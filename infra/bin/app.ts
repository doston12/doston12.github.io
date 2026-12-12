#!/usr/bin/env node
/**
 * Context (pass with -c, never commit personal values):
 *   domainName   apex domain, optional until registered
 *   githubRepo   "owner/repo" for the deploy role (required for GithubOidcStack)
 *   budgetEmail  where budget alerts go
 *   existingOidcProviderArn  reuse an account's existing GitHub OIDC provider
 */
import { App } from 'aws-cdk-lib';
import { GithubOidcStack } from '../lib/github-oidc-stack.ts';
import { SiteStack } from '../lib/site-stack.ts';

const app = new App();
const ctx = (key: string): string | undefined => app.node.tryGetContext(key) || undefined;

// us-east-1: CloudFront certificates must live there; keeping everything in one region is simplest.
const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1' };

const site = new SiteStack(app, 'SiteStack', {
  env,
  domainName: ctx('domainName'),
  budgetEmail: ctx('budgetEmail'),
  description: 'Personal website: S3 + CloudFront static hosting',
});

const githubRepo = ctx('githubRepo');
if (githubRepo) {
  new GithubOidcStack(app, 'GithubOidcStack', {
    env,
    githubRepo,
    bucket: site.bucket,
    distribution: site.distribution,
    existingProviderArn: ctx('existingOidcProviderArn'),
    description: 'GitHub Actions OIDC deploy role for the personal website',
  });
}
