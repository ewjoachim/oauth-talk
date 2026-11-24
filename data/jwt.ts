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
    "signature": "aA-Htfuuxk-EDgxclYLzW0pNdbYBEgxG3Y2OUAVAhou0opl9Xs3HZ3Rs_QRrn6FBW4p-C4WZGSxfSNQewzo83c3OXN7sN5lgN8Ji3hL18hxD_sKZBiyOhRg8mxK_AR_cLK9iEFr6Nt6FFgiIVzpJULATlZr1Lpv48uA1czJUq1MIAPgJeIHgrscV6re4i6GlMtNDuHeOADUne77uWDNrDFvUxi6tyxFQ5-FKyVe-k7HzafsYcLW621BGlqqkY5I5tuekb98c8UCElCbYTSpEspheygtB-TUUxZrplLBnpayh_MQ4tvKwdDrdhKyBuy2VzJlqvS_sT3iuh5q0kgieZw",
    "tamperedPayload": "eyJpc3MiOiJodHRwczovL3Zpc2l0c3RhdHMuZXhhbXBsZSIsInN1YiI6ImJvYiIsImF1ZCI6Imh0dHBzOi8vYXBpLnZpc2l0c3RhdHMuZXhhbXBsZSIsImNsaWVudF9pZCI6ImJvdGlmeSIsInNjb3BlIjoidmlzaXRzOmFkbWluIiwiaWF0IjoxNzk2MTEyMDAwLCJleHAiOjE3OTYxMTU2MDB9"
  },
  "jwks": {
    "keys": [
      {
        "kty": "RSA",
        "kid": "vs-2026-11",
        "use": "sig",
        "alg": "RS256",
        "n": "p5Dx0Z2McjCA-OTVR_OtdMWz8Xz5rLaxj0RA85SJk5uGIXncwvvknce1qWEemLH3hV9qGACAYoTT7_8iL9mE_Ix3Xf-mDXq5huNkUpHxWBzQuC-dJNQYf_0TlgZnl2do7p21gmFdOetJQfi38dcsz1JsDIwFA6Fj_cPtOMeY98ojP0YQVC0cnyY9HKeavP_ZsVln6eT6_kKb2NF1EG6o9e7i4iKdFi8xODEq_DI4btTUwkeMe1BWFc98PhDLqJgqnXawbgTOawDAYhf7rEgxTNJ5OFBEyc9uW_YEuhAynA0e0qQd9RrB3IEPEjbzeRKwdy51dw9Z1Crqwzd1Ne8mHQ",
        "e": "AQAB"
      },
      {
        "kty": "RSA",
        "kid": "vs-2026-05",
        "use": "sig",
        "alg": "RS256",
        "n": "8FzonLtxzHv-p8JxN9v_tz21kdt0UOcaou4wrc_ptxpwazHojvZ5fH70_rFGogZGVnWvJp0wsARXjA_QybUE7U0G6wztYe6NGYAwrWMYwaVcTi0hnN4_-K_jfh1qot09WHKc6jyPc6cpX-wodBPGoyYW-1umRgpHh-g5tEdTmpP80-l7Yfq3UXc_pPB4CXazEhpN6NXmpAU8HyRl9F0gnuepRUwIWIDz5Aifh5VCQjzbr799obUNyDWd7DK5iH3CjaeG_HwELRrqFC05LnbSvPgzKLb8PaGsZt8bf1a6xXS9Q8G_L0I-SD22EBP7aZF1RYfPckiHvMYQ9WRt8BLiew",
        "e": "AQAB"
      }
    ]
  },
  "idToken": {
    "header": {
      "alg": "RS256",
      "typ": "JWT",
      "kid": "vs-2026-11"
    },
    "payload": {
      "iss": "https://visitstats.example",
      "sub": "bob",
      "aud": "botify",
      "iat": 1796112000,
      "exp": 1796112300,
      "auth_time": 1796111940,
      "amr": [
        "pwd",
        "otp"
      ],
      "email": "bob@acme.com"
    },
    "segments": {
      "header": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InZzLTIwMjYtMTEifQ",
      "payload": "eyJpc3MiOiJodHRwczovL3Zpc2l0c3RhdHMuZXhhbXBsZSIsInN1YiI6ImJvYiIsImF1ZCI6ImJvdGlmeSIsImlhdCI6MTc5NjExMjAwMCwiZXhwIjoxNzk2MTEyMzAwLCJhdXRoX3RpbWUiOjE3OTYxMTE5NDAsImFtciI6WyJwd2QiLCJvdHAiXSwiZW1haWwiOiJib2JAYWNtZS5jb20ifQ",
      "signature": "iBt4xFkJ4RmrXR8wjYqP3pwBN0s72twLNgP4C-PhTzVTNvJsXVCJVnHEKzziNOmbeA53FRfnxLdXnCJZhw6L_YZ7okte4A0-CXVqrCaHbs2SKG0y1LhqsIZfTyqGAdfGxBncTTABaAhlxB9qZfvpOiMHCDNRX0ONLqiK9LIFVGYuWkerXth65k596dffurrtD3jblgjTsp0y4KlfkkKmJYYUQt8Z--HaiW9wLmWrkJDkl7medBK8phLcveXs_4IUZpSTO4uq5j293tOnaTrgRA3lubQNxS3rh9rh47SdgwbmVeLhMNLtfoTUK2R5HZsKxqoCMzmcwezjO2F6BIGdHw"
    }
  }
} as const;
