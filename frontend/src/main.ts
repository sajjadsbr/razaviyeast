import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Keep every link on the exact origin and port the visitor opened. Without
// this, a server rendered or cached base href can drop the port of the site
// (for example :35102) and send clicks to the wrong address.
const base = document.querySelector('base');
if (base) {
  base.setAttribute('href', `${window.location.origin}/`);
}

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
