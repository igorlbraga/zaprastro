export type IReceivedMessageDTO = {
  instanceId: number;
  fromMe: boolean;
  name: string | null;
  jid: string;
  phone: string | null;
  message: string;
};
