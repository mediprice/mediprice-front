import 'server-only';

import { BlockList } from 'node:net';

import { z } from 'zod';

/** Cloudflare가 공개한 프록시 대역(cloudflare.com/ips)에서 온 요청만 CF-Connecting-IP를 믿는다. */
const CLOUDFLARE_PROXIES = new BlockList();
for (const cidr of [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
]) {
  const [address = '', prefix] = cidr.split('/');
  CLOUDFLARE_PROXIES.addSubnet(address, Number(prefix), familyOf(address));
}

function familyOf(ip: string) {
  return ip.includes(':') ? 'ipv6' : 'ipv4';
}

function parseIp(value: string | null | undefined) {
  const ip = value?.trim() ?? '';
  return z.union([z.ipv4(), z.ipv6()]).safeParse(ip).success ? ip : null;
}

/** x-real-ip·x-forwarded-for는 Vercel이 덮어쓰므로 Vercel 위에서만 믿을 수 있고, 그 주소가 Cloudflare 대역일 때만 Cloudflare가 적은 사용자 IP를 쓰며 IP 형식이 아니면 버린다. */
export function clientIpOf(incoming: Headers) {
  const peer = parseIp(
    incoming.get('x-real-ip') ?? incoming.get('x-forwarded-for')?.split(',')[0],
  );
  if (!peer || !CLOUDFLARE_PROXIES.check(peer, familyOf(peer))) return peer;
  return parseIp(incoming.get('cf-connecting-ip')) ?? peer;
}
