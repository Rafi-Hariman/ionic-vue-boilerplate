import { deleteApp, getApps } from 'firebase-admin/app'
import { adminServices } from '../server/firebase.ts'

// Read-only checks. Never print credentials, user records, or document contents.
try {
  const { auth, db } = adminServices()
  const checks = await Promise.allSettled([
    auth.projectConfigManager().getProjectConfig(),
    db.listCollections(),
  ])
  for (const [index, result] of checks.entries()) {
    const service = index === 0 ? 'Firebase Authentication' : 'Cloud Firestore'
    if (result.status === 'fulfilled') console.log(`${service}: connected (read-only check).`)
    else {
      const code = result.reason?.code
      console.error(`${service}: unavailable (code: ${typeof code === 'string' || typeof code === 'number' ? code : 'unknown'}). Check service activation and service account permissions.`)
      process.exitCode = 1
    }
  }
} catch {
  console.error('Firebase Admin configuration is missing or invalid. Set FIREBASE_PROJECT_ID and either inline service account credentials or GOOGLE_APPLICATION_CREDENTIALS. No credentials were printed.')
  process.exitCode = 1
} finally {
  await Promise.all(getApps().map((app) => deleteApp(app)))
}
