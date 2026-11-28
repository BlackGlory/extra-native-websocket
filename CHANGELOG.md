# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.5.4](https://github.com/BlackGlory/extra-native-websocket/compare/v0.5.3...v0.5.4) (2026-11-28)


### Bug Fixes

* **connect:** remove the abort event listener after opening the socket ([4f8be52](https://github.com/BlackGlory/extra-native-websocket/commit/4f8be52b468e760b8b06d05ddce2d5f93bde6312))

### [0.5.3](https://github.com/BlackGlory/extra-native-websocket/compare/v0.5.2...v0.5.3) (2026-06-19)

### [0.5.2](https://github.com/BlackGlory/extra-native-websocket/compare/v0.5.1...v0.5.2) (2026-05-24)


### Features

* remove the instance after an error or close event ([5bdef29](https://github.com/BlackGlory/extra-native-websocket/commit/5bdef292f1ad7adf026b7d298b96709e3ef64e1c))

### [0.5.1](https://github.com/BlackGlory/extra-native-websocket/compare/v0.5.0...v0.5.1) (2026-02-27)


### Bug Fixes

* **auto-reconnect, auto-reconnect-with-exponential-backoff:** add missing signals ([eb76d5d](https://github.com/BlackGlory/extra-native-websocket/commit/eb76d5d05f2234b307606ef36e485045e083a667))

## [0.5.0](https://github.com/BlackGlory/extra-native-websocket/compare/v0.4.1...v0.5.0) (2025-07-21)


### ⚠ BREAKING CHANGES

* **auto-reconnect-with-exponential-back-off:** Redesigned params of `autoReconnectWithExponentialBackOff`
* Node.js v18 => v22

* **auto-reconnect-with-exponential-back-off:** improve params ([452a9e0](https://github.com/BlackGlory/extra-native-websocket/commit/452a9e07cd0ca012545605af890b7a9ba87e61fc))
* upgrade dependencies ([41fce62](https://github.com/BlackGlory/extra-native-websocket/commit/41fce624b3fc1dc655739abae0790c2bd78500b1))

### [0.4.1](https://github.com/BlackGlory/extra-native-websocket/compare/v0.4.0...v0.4.1) (2024-08-01)


### Features

* improve `connect` ([c77bd44](https://github.com/BlackGlory/extra-native-websocket/commit/c77bd44cde4ef1beb632edabb7523fec08c366d2))

## [0.4.0](https://github.com/BlackGlory/extra-native-websocket/compare/v0.3.2...v0.4.0) (2023-12-08)


### ⚠ BREAKING CHANGES

* - CommonJS => ESM
- The minimal Node.js is v18.17.0

* upgrade dependencies ([df58bf9](https://github.com/BlackGlory/extra-native-websocket/commit/df58bf92ca7a25496478993941386c93239b77ae))

### [0.3.2](https://github.com/BlackGlory/extra-native-websocket/compare/v0.3.1...v0.3.2) (2023-06-10)


### Bug Fixes

* export src ([06e67e2](https://github.com/BlackGlory/extra-native-websocket/commit/06e67e26fe831449b865a8f54667600b3662d5b2))

### [0.3.1](https://github.com/BlackGlory/extra-native-websocket/compare/v0.3.0...v0.3.1) (2022-06-08)

## [0.3.0](https://github.com/BlackGlory/extra-native-websocket/compare/v0.2.2...v0.3.0) (2022-06-08)


### ⚠ BREAKING CHANGES

* addEventListener, removeEventListener are removed

* use Emitter from @blackglory/structures ([e4f9bca](https://github.com/BlackGlory/extra-native-websocket/commit/e4f9bca9d956c1046bccd4833003328ba50f69d1))

### [0.2.2](https://github.com/BlackGlory/extra-native-websocket/compare/v0.2.1...v0.2.2) (2022-06-03)


### Features

* add autoReconnectWithExponentialBackOff ([9392273](https://github.com/BlackGlory/extra-native-websocket/commit/9392273ede84b42112a1ae09246d2bffc6d1e02c))

### [0.2.1](https://github.com/BlackGlory/extra-native-websocket/compare/v0.2.0...v0.2.1) (2022-06-02)


### Bug Fixes

* **autoReonnect:** remove the close event listener before reconnection ([5152d47](https://github.com/BlackGlory/extra-native-websocket/commit/5152d47be6f02d1447bdffd45d97ccfbf01f3888))

## [0.2.0](https://github.com/BlackGlory/extra-native-websocket/compare/v0.1.0...v0.2.0) (2022-05-31)


### ⚠ BREAKING CHANGES

* previously unsent messages will be sent after connecting

### Features

* previously unsent messages will be sent after connecting ([1ac535a](https://github.com/BlackGlory/extra-native-websocket/commit/1ac535a0cb3364d1393930adbff2b204d0c9e2ed))

## 0.1.0 (2022-05-30)


### Features

* init ([04243e0](https://github.com/BlackGlory/extra-native-websocket/commit/04243e0c086572a595eae340de7f20a8e5997fc5))
