import {ensureTerms} from './terms.js';
import './theme.js';
import './soft-light.css';
import './route-tracker.css';
// No map imports, tile requests or location requests before explicit acceptance.
await ensureTerms();
await import('./main.js');
