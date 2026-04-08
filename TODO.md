# TODO - POS Sync Integration (Frontend + Backend)

- [x] Backend: add Sequelize model for Products (`../backend-jitu/src/models/Products.js`)
- [x] Backend: add Sequelize model for Sales (`../backend-jitu/src/models/Sales.js`)
- [x] Backend: add sync route (`../backend-jitu/src/routes/Sync.js`) with upsert POS endpoint
- [x] Backend: register sync route in `../backend-jitu/src/app.js`
- [x] Frontend: update sync button logic in `src/app/profile/pengaturan/page.tsx` to call backend `/api/sync/pos`
- [x] Frontend: show sync result message based on backend response
- [ ] Testing prep: document remaining runtime checks (critical-path vs thorough)
