import "dotenv/config";
import {PrivyClient} from '@privy-io/node';

export const Config = {
    APP_ID : process.env.APP_ID!,
    APP_SECRET : process.env.APP_SECRET!
}

export const privy = new PrivyClient({
  appId: Config.APP_ID,
  appSecret: Config.APP_SECRET
});

