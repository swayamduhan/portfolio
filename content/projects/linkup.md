<!-- DRAFT: structure is real, prose is a starting point. Edit freely -
     this file is the whole modal body, no code changes needed. -->

## Overview

Random one-to-one video calling between strangers, where the media never touches
my server. The signaling server introduces two peers and then gets out of the
way — it knows a call exists, but not what is in it.

## Architecture

- **Signaling** — WebSockets, handling the matchmaking queue and the SDP
  offer/answer exchange
- **Media** — WebRTC peer connection, direct between the two clients
- **NAT traversal** — a self-hosted **CoTurn** server, so peers behind symmetric
  NATs or restrictive firewalls can still connect
- **Client** — React

## The part I am actually proud of

Chat originally rode the same WebSocket as signaling, which meant every typed
message was a round trip through my server for a connection that was already
peer-to-peer.

Moving chat onto **RTCDataChannels** — the same transport already carrying the
video — cut server load by **50%** and message latency by **20%**. After the
handshake, the server carries nothing.

## Deployment

EC2, with automated Let's Encrypt certificate renewal. WebRTC requires a secure
context, so a lapsed certificate is not a degraded experience — it is a total
outage.

> TODO: note the matchmaking strategy — FIFO queue, or something smarter about
> reconnects and skip behaviour?

## Known limits

TODO — worth being honest here about what happens under load, or when both peers
are behind symmetric NAT and TURN relay becomes mandatory.
