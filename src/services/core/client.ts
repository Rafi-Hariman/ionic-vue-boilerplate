import { firebaseAuth } from '../firebase';

import { createHttpClient } from './http';

export const apiClient = createHttpClient({
  endpoint: `${import.meta.env.BASE_URL}api/tamara`,
  session: () => firebaseAuth().currentUser,
});
