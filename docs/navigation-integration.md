# Navigation integration (shell ↔ remotes)

This document explains the navigation-related changes we made so the Shell (ai4wms) drives routing and shares the selected menu title with remotes (ai4wms-inbound, ai4wms-outbound).

Summary
- The Shell fetches the navigation menu from the backend, builds route definitions, and stores the full menu tree and the currently selected menu in a global Redux slice (`navigation`).
- Remotes (Inbound / Outbound) read `navigation.currentMenu` from the shared Redux store and render the active menu caption (or fall back to a default when standalone).

Files changed / added
- `ai4wms/src/redux/slices/app/navigationSlice.js` — new slice that holds:
  - `modules` — full menu tree returned by the navigation API
  - `currentMenu` — currently selected menu (caption, screenPath, app)

- `ai4wms/src/redux/store.js` — registered the `navigation` reducer in the global store so it is part of the shell's centralized Redux state.

- `ai4wms/src/components/routing/PrivateRoutes.jsx` — updated to:
  1. Fetch navigation API (existing behavior) and cache in localStorage.
  2. Save the full menu tree to the global store via `setNavigationModules`.
  3. Build `routes` for React Router and set `navigation.currentMenu` whenever the location changes.

- `ai4wms-inbound/src/components/ChangePasswordForm.jsx` — reads `state.navigation.currentMenu` via `useSelector` and uses the caption as the page title (falls back to hardcoded text when `currentMenu` is null).

- `ai4wms-outbound/src/components/UserPreferenceForm.jsx` — same as inbound: reads `state.navigation.currentMenu` and shows the caption.

How the flow works (runtime)
1. User logs in to Shell → Shell calls navigation API (`useGetNavigationMutation`) in `PrivateRoutes`.
2. Shell receives menu tree (array of modules) and:
   - caches it in `localStorage.navMenus`
   - dispatches `setNavigationModules(menuTree)` (stores the full tree in `navigation.modules`)
   - constructs `routes` (path, component, name, app) from the tree and registers them in the router.
3. When React Router navigates to a path (e.g. `/user-preference`), `PrivateRoutes` matches the route and dispatches `setCurrentMenu({ caption, screenPath, app })`.
4. Any federated component rendered by Shell (Inbound/Outbound) that uses:

   ```js
   const currentMenu = useSelector(state => state.navigation?.currentMenu);
   ```

   will immediately see the selected menu caption and can display it.

Standalone vs hosted behavior
- Hosted (normal MF runtime): remotes are lazy-loaded into the Shell's React tree. The Shell provides the single Redux Provider; remotes' `useSelector`/`useDispatch` refer to the Shell store, so `navigation.currentMenu` is available.
- Standalone (remote run on its own port): remotes still run their own `configureStore`. In that mode `state.navigation` will not be populated (unless you explicitly fetch/register navigation in the remote). Remote components use a safe fallback when `currentMenu` is null (we implemented `currentMenu?.caption || 'Fallback Title'`).

Developer notes / next steps
- If you want the remotes to work identically when standalone, either:
  - Move the navigation fetch into the shared library and let remotes fetch & populate their own local `navigation` slice, or
  - Expose the Shell's navigation slice via Module Federation and have remotes import it (less recommended).
- If you need module-level information (module label / icon) added to `currentMenu`, update `PrivateRoutes` to include the whole menu object when dispatching `setCurrentMenu`.
- Example selector to use in remotes:

```js
// in any federated component
import { useSelector } from 'react-redux';
const currentMenu = useSelector((state) => state.navigation?.currentMenu);
const title = currentMenu?.caption || 'Default Title';
```

Files (quick links)
- ai4wms navigation slice: `ai4wms/src/redux/slices/app/navigationSlice.js`  
- shell store registration: `ai4wms/src/redux/store.js`  
- route loader & current-menu dispatch: `ai4wms/src/components/routing/PrivateRoutes.jsx`  
- inbound usage: `ai4wms-inbound/src/components/ChangePasswordForm.jsx`  
- outbound usage: `ai4wms-outbound/src/components/UserPreferenceForm.jsx`

