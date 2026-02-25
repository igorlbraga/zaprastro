export type IReceivedMessageDTO = {
  instanceId: string;
  fromMe: boolean;
  name: string | null;
  jid: string;
  phone: string | null;
  message: string;
};
