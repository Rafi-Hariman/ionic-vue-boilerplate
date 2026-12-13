import { authenticate } from '../server/auth/context.js';
import { HttpError } from '../server/http/errors.js';
import { respond } from '../server/http/response.js';
import { commandForRoute, resolveRoute } from '../server/http/routes.js';
import { readJson } from '../server/http/validation.js';
import { executeCommand } from '../server/services/commands.js';

export default {
  async fetch(request: Request): Promise<Response> {
    return respond(async () => {
      const url = new URL(request.url);
      const resources = url.searchParams.getAll('resource');
      if (resources.length > 1) throw new HttpError(400, 'Layanan tidak valid.');
      const resource = resources[0];
      // Preserve POST /api/tamara for integrations using the original action contract.
      const route = resource === undefined ? null : resolveRoute(resource, request.method);
      if (!route && request.method !== 'POST') throw new HttpError(405, 'Metode tidak didukung.');
      const context = await authenticate(request);
      const body = request.method === 'GET' ? { cursor: url.searchParams.get('cursor') } : await readJson(request);
      return executeCommand(context, route ? commandForRoute(route, body) : body, route === null);
    });
  },
};
