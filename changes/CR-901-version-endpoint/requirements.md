# CR-901: the confirmed requirements

- **REQ-1** (new): The API MUST answer GET /version with 200 and a JSON body { name, version } taken from package.json.
  - GET /version returns 200 with the name and version in package.json
  - The endpoint needs no authentication
