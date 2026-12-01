import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { S3Client } from '@aws-sdk/client-s3';
import { fromCognitoIdentityPool } from '@aws-sdk/credential-providers';
import { CFG } from './config';
import { currentSession } from './auth';

const doc = (credentials) => DynamoDBDocumentClient.from(new DynamoDBClient({ region: CFG.region, credentials }), { marshallOptions: { removeUndefinedValues: true } });
const pool = (logins) => fromCognitoIdentityPool({ clientConfig: { region: CFG.region }, identityPoolId: CFG.identityPoolId, logins });

// Guest access: read-only (plus newsletter sign-up). Used at build time and by the sign-up form.
export const guestDb = () => doc(pool());

// Signed-in editor access. The token is re-read each time, so long sessions keep working.
export function clients() {
  const provider = `cognito-idp.${CFG.region}.amazonaws.com/${CFG.userPoolId}`;
  const credentials = pool({ [provider]: async () => (await currentSession()).getIdToken().getJwtToken() });
  return { db: doc(credentials), s3: new S3Client({ region: CFG.region, credentials }) };
}
