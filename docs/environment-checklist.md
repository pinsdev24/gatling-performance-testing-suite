# Performance Test Environment Checklist

Use this before Load / Stress / Endurance / Scalability campaigns (and before production validation).

## Connectivity & deployment readiness

- [ ] API process is running (`GET /health` returns `UP`)
- [ ] Base URL reachable from the Gatling runner (`baseUrl` parameter)
- [ ] Correct build/version deployed (note commit SHA / image tag)
- [ ] No unintended proxy / VPN interference

## Test accounts & configuration data

- [ ] Seed script executed (`npm run seed` in `api/`)
- [ ] Test users present in DB / `users.csv` still valid
- [ ] Route catalogue matches `routes.csv`
- [ ] Travel date parameter yields trips (`travelDate` or default tomorrow)

## Data & isolation

- [ ] Database reset or isolated schema for the campaign
- [ ] Enough seats / trips for expected booking volume
- [ ] No production data / credentials in feeders

## Monitoring readiness

- [ ] Decide which metrics to capture (response time, error %, throughput, DB counts)
- [ ] `/metrics/summary` available for pre/post DB sanity checks
- [ ] Disk space for Gatling HTML reports

## Collaboration / source control

- [ ] Branch pushed (GitHub / Bitbucket)
- [ ] Simulation & feeder changes reviewed
- [ ] CI smoke job green on the branch

## Sign-off

| Role | Name | Date | OK |
| --- | --- | --- | --- |
| Performance tester |  |  | ☐ |
| Delivery / squad contact |  |  | ☐ |
