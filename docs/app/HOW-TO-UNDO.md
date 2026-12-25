# How to undo the installable app

The service worker (`/sw.js`) stays on people's phones after a normal undo, so the undo has two
parts. Do both in the same pull request.

1. **Take the feature out.** Revert the pull request that added the installable app.
2. **Remove the worker from phones.** Before merging that revert, add `public/sw.js` back with the
   contents of `sw-remove.js` (in this folder; the revert deletes it, so copy it first).
   Do not simply delete `public/sw.js`: phones that already have the old worker would keep it.

After it is live, each phone removes the worker and its stored offline page the next time that person
opens the site while online. Leave the self-removing `public/sw.js` in place for a few months.

The GSWAU icon on a home screen can only be deleted by its owner. Until then it still opens
the normal website.

## Turning off only the offline page

To keep the icon and full screen but drop the worker, replace `public/sw.js` with `sw-remove.js` and
remove the `registerServiceWorker()` call in `src/components/InstallApp.tsx`.
