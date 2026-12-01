// Site-wide settings in one place. These IDs are public identifiers, not secrets.
export const CFG = {
  siteUrl: 'https://manar.in',
  region: 'ap-south-1',
  identityPoolId: 'ap-south-1:ad33aff1-ab87-444c-9106-6103e82eb9ac',
  userPoolId: 'ap-south-1_Bn8t7yRhH',
  clientId: 'svha49bvqqhecvq8f8tuhn3ic',
  bucket: 'manar-media-2026',
  // When AWS enables CloudFront, change only this line to the CloudFront address.
  mediaBase: 'https://manar-media-2026.s3.ap-south-1.amazonaws.com',
  tables: { articles: 'Articles', archive: 'ArchivedArticles', settings: 'Settings', subscribers: 'Subscribers' },
};
