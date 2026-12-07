# SecureBuild Frontend

## F2: finding detail drawer and SBOM tab

- `src/features/findings/FindingDetailDrawer.jsx`: score with readable CVSS vector, why that score, fix version with a copyable upgrade command, dependency path, linked CVEs, references, ignore / re-open (hidden for viewers)
- `src/features/sbom/SbomTab.jsx`: summary cards, search and filters, sortable component table, CycloneDX export
- `src/api/`: API client for the Express backend
- `src/App.jsx` is only a demo harness for these two pieces; F1 owns the real layout

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest suite
```

Start the backend first: `/api` is proxied to `http://localhost:4000`.
