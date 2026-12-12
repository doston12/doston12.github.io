/** CDK assertion tests (G7): the infrastructure keeps the constitution's hosting guarantees. */
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY } from '../lib/headers.ts';
import { GithubOidcStack } from '../lib/github-oidc-stack.ts';
import { SiteStack } from '../lib/site-stack.ts';

const env = { account: '123456789012', region: 'us-east-1' };

function build(domainName?: string) {
  const app = new App();
  if (domainName) {
    // Satisfy HostedZone.fromLookup without calling AWS.
    app.node.setContext(`hosted-zone:account=${env.account}:domainName=${domainName}:region=${env.region}`, {
      Id: '/hostedzone/Z123', Name: `${domainName}.`,
    });
  }
  const site = new SiteStack(app, 'Site', { env, domainName, budgetEmail: 'alerts@example.com' });
  const oidc = new GithubOidcStack(app, 'Oidc', { env, githubRepo: 'owner/personal-website', bucket: site.bucket, distribution: site.distribution });
  return { site: Template.fromStack(site), oidc: Template.fromStack(oidc) };
}

describe('SiteStack', () => {
  const { site } = build();

  it('bucket is private, encrypted and TLS-only', () => {
    site.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
      BucketEncryption: Match.objectLike({}),
    });
    site.hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: { Statement: Match.arrayWith([Match.objectLike({ Effect: 'Deny', Condition: { Bool: { 'aws:SecureTransport': 'false' } } })]) },
    });
    site.hasResource('AWS::S3::Bucket', { DeletionPolicy: 'Retain' });
  });

  it('CloudFront reads the bucket through Origin Access Control and forces HTTPS', () => {
    site.resourceCountIs('AWS::CloudFront::OriginAccessControl', 1);
    site.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        DefaultRootObject: 'index.html',
        DefaultCacheBehavior: Match.objectLike({ ViewerProtocolPolicy: 'redirect-to-https', Compress: true }),
        CustomErrorResponses: Match.arrayWith([
          Match.objectLike({ ErrorCode: 403, ResponseCode: 404, ResponsePagePath: '/404.html' }),
          Match.objectLike({ ErrorCode: 404, ResponseCode: 404, ResponsePagePath: '/404.html' }),
        ]),
      }),
    });
  });

  it('sends the security headers from the contract', () => {
    site.hasResourceProperties('AWS::CloudFront::ResponseHeadersPolicy', {
      ResponseHeadersPolicyConfig: Match.objectLike({
        SecurityHeadersConfig: Match.objectLike({
          StrictTransportSecurity: Match.objectLike({ AccessControlMaxAgeSec: 63072000, IncludeSubdomains: true, Preload: true }),
          ContentSecurityPolicy: Match.objectLike({ ContentSecurityPolicy: CONTENT_SECURITY_POLICY }),
          FrameOptions: Match.objectLike({ FrameOption: 'DENY' }),
          ContentTypeOptions: Match.objectLike({ Override: true }),
          ReferrerPolicy: Match.objectLike({ ReferrerPolicy: 'strict-origin-when-cross-origin' }),
        }),
      }),
    });
    expect(CONTENT_SECURITY_POLICY).toContain("script-src 'self'");
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/script-src[^;]*unsafe-inline/);
  });

  it('attaches the URL rewrite function on viewer request', () => {
    site.hasResourceProperties('AWS::CloudFront::Function', { FunctionConfig: Match.objectLike({ Runtime: 'cloudfront-js-2.0' }) });
    site.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        DefaultCacheBehavior: Match.objectLike({ FunctionAssociations: [Match.objectLike({ EventType: 'viewer-request' })] }),
      }),
    });
  });

  it('has a 5 USD monthly budget with email alerts', () => {
    site.hasResourceProperties('AWS::Budgets::Budget', {
      Budget: Match.objectLike({ BudgetLimit: { Amount: 5, Unit: 'USD' }, TimeUnit: 'MONTHLY' }),
      NotificationsWithSubscribers: Match.arrayWith([Match.objectLike({ Notification: Match.objectLike({ Threshold: 80 }) })]),
    });
  });

  it('without a domain: no certificate and no DNS records', () => {
    site.resourceCountIs('AWS::CertificateManager::Certificate', 0);
    site.resourceCountIs('AWS::Route53::RecordSet', 0);
  });
});

describe('SiteStack with a custom domain', () => {
  const { site } = build('example.dev');

  it('adds a DNS-validated certificate for apex and www', () => {
    site.hasResourceProperties('AWS::CertificateManager::Certificate', {
      DomainName: 'example.dev',
      SubjectAlternativeNames: ['www.example.dev'],
      ValidationMethod: 'DNS',
    });
  });

  it('serves both names over the certificate and creates A + AAAA alias records', () => {
    site.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({ Aliases: ['example.dev', 'www.example.dev'] }),
    });
    site.resourceCountIs('AWS::Route53::RecordSet', 4);
  });
});

describe('GithubOidcStack', () => {
  const { oidc } = build();

  it('trusts only the main branch of the repository', () => {
    oidc.hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: {
        Statement: [
          Match.objectLike({
            Action: 'sts:AssumeRoleWithWebIdentity',
            Condition: {
              StringEquals: {
                'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
                'token.actions.githubusercontent.com:sub': 'repo:owner/personal-website:ref:refs/heads/main',
              },
            },
          }),
        ],
      },
    });
  });

  it('can only touch the site bucket and invalidate the distribution', () => {
    const policies = oidc.findResources('AWS::IAM::Policy');
    const statements = Object.values(policies).flatMap((p) => (p as { Properties: { PolicyDocument: { Statement: { Action: string | string[] }[] } } }).Properties.PolicyDocument.Statement);
    const actions = statements.flatMap((s) => [s.Action].flat()).sort();
    expect(actions).toEqual(['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation', 's3:DeleteObject', 's3:GetObject', 's3:ListBucket', 's3:PutObject']);
    expect(JSON.stringify(statements)).not.toContain('"*"');
  });

  it('rejects a malformed repository name', () => {
    const app = new App();
    const site = new SiteStack(app, 'S', { env });
    expect(() => new GithubOidcStack(app, 'O', { env, githubRepo: 'not a repo', bucket: site.bucket, distribution: site.distribution })).toThrow(/owner\/repo/);
  });
});
