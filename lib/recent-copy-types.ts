export type RecentCopyOption = {
  id: string;
  /** CSV `고객명` (가운데 마스킹, 예: 홍*동). 없을 수 있음 */
  customerName?: string;
  title: string;
  subtitle: string;
};
