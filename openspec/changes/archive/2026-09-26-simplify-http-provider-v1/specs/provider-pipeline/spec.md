# Spec Delta

## REMOVED Requirements

### Requirement: Built-in authentication strategies

**Reason**: The generic HTTP Provider is reduced to request construction and response decoding; authentication and signing move to future Providers.

**Migration**: Express static credentials with ordinary Headers and `secret://` references. Use a future dedicated Provider for OAuth2, Google Service Account, AWS SigV4, Tencent TC3, or Aliyun HMAC.
