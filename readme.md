## auth router
POST/signup
POST/login
POST/logout

## profile router
GET /profile/view
PATCH /profile/edit
PATCH /profile/password


## connection request router
POST/request/send/interested/:userId
POST/request/send/ignored/:userId
POST/request/review/accepted/:userId
POST/request/review/rejected/:userId

## userRouter
GET /user/connections
GET /user/requests
GET /user/feed



STATUS
ignore, interested, accepted, rejected