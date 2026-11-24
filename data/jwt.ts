export const JWT = {
  "header": {
    "alg": "RS256",
    "typ": "at+jwt",
    "kid": "vs-2026-11"
  },
  "payload": {
    "iss": "https://visitstats.example",
    "sub": "bob",
    "aud": "https://api.visitstats.example",
    "client_id": "botify",
    "scope": "visits:read",
    "iat": 1796112000,
    "exp": 1796115600
  },
  "tamperedPayload": {
    "iss": "https://visitstats.example",
    "sub": "bob",
    "aud": "https://api.visitstats.example",
    "client_id": "botify",
    "scope": "visits:admin",
    "iat": 1796112000,
    "exp": 1796115600
  },
  "segments": {
    "header": "eyJhbGciOiJSUzI1NiIsInR5cCI6ImF0K2p3dCIsImtpZCI6InZzLTIwMjYtMTEifQ",
    "payload": "eyJpc3MiOiJodHRwczovL3Zpc2l0c3RhdHMuZXhhbXBsZSIsInN1YiI6ImJvYiIsImF1ZCI6Imh0dHBzOi8vYXBpLnZpc2l0c3RhdHMuZXhhbXBsZSIsImNsaWVudF9pZCI6ImJvdGlmeSIsInNjb3BlIjoidmlzaXRzOnJlYWQiLCJpYXQiOjE3OTYxMTIwMDAsImV4cCI6MTc5NjExNTYwMH0",
    "signature": "UUfUijWKILpvT-9HY6I5DytcQc52tmtddQgYxFvGTqFciOixHWOFu9q1I_gMDOrwQKsEOFH9-bjBhW69mx9seyNTIWaobW6JM2awlt5wo25dzzZQ-SISHwAEZgskAfl90ss6iU52RIXccpxqvwi6ynTFhgKMvqTqtYQnC610fuM2zj40vGnXFWWXKxV9Us3OESlM4Dj9RLN9D31pB1ccxaRUmSWgePyBWGCq5GK2rAYl6GAdo6EGzmPkTYnRDjA4C82BsUt4OV1AphWrW8iTlB_Uv1_i4Dt2tVT8tsu6Q6iT2krvs4NnI-Nz2-clpcfdWRX8T2GQijYclY7PcIY0Xg",
    "tamperedPayload": "eyJpc3MiOiJodHRwczovL3Zpc2l0c3RhdHMuZXhhbXBsZSIsInN1YiI6ImJvYiIsImF1ZCI6Imh0dHBzOi8vYXBpLnZpc2l0c3RhdHMuZXhhbXBsZSIsImNsaWVudF9pZCI6ImJvdGlmeSIsInNjb3BlIjoidmlzaXRzOmFkbWluIiwiaWF0IjoxNzk2MTEyMDAwLCJleHAiOjE3OTYxMTU2MDB9"
  },
  "jwks": {
    "keys": [
      {
        "kty": "RSA",
        "kid": "vs-2026-11",
        "use": "sig",
        "alg": "RS256",
        "n": "qXF1zIqbUbJWefIWhNpl5aNB27hKkAWtOFA4ezh8y_lmAoq1dPA_qRbKFg1ajBBFK2dBbakCoRdxuhPana41VFn48uA8HG2LCNNqQokLuXaU-BkakNmITXRcYEzUVPg4SGvXtuuIgIRQ1GuFh2IuIkR349CDMFD2k-PbAdsUmtV9B3-GKm9MB2Zkd9lRDMLKpjqGtbLHjLA63oJrZjacAo3gqywRVDxKyXnVm4ZRX7k9YG-WBfAeTPNQkpeWCFK025m8rEx_z7UjTnwMB_IcurdGueYJd_OveHxWPICZsn9Cy6UEgusBjXx5-Pha8ylk1p5p_sRp7GJD_hgSj3eB6w",
        "e": "AQAB"
      },
      {
        "kty": "RSA",
        "kid": "vs-2026-05",
        "use": "sig",
        "alg": "RS256",
        "n": "xVSxrARQ6P6BUvYFIkpxeFheyuoMpXxOKRoH86ajiHzwPhvzC-1GtDZxVj07dOLIw2ti3yUoIE5Eg34HYX4UxLfc2Vb_huzF1Nvp6Vek2tAFoGp_9Vik5dZyq6kqgE73CI7zCHfCThTVvhbgruHnL9o_PE-UdyR911nLRGKsJD7Tk_vUVU5oCxy9UGUrYoPcRzsMjwGb0EFOBfyYVl5U76oSJrzaoKSULl87yJK0C_sNoMuoqPQJ0kiXZrdqbymrHwHG1JY6SRQvHOh3jacxARR7_79osDTQMywdkiIFlCm6JDkKSQsoSVmU6UYWyIMwupWvEU49hOudreOpiMvflQ",
        "e": "AQAB"
      }
    ]
  }
} as const;
