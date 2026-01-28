import { createSSRApp } from "vue";
import App from "./App.vue";
import store from "./store";
import { mockInterceptor } from "./utils/mockInterceptor";

export function createApp() {
  const app = createSSRApp(App);
  app.use(store);

  uni.addInterceptor("request", {
    async invoke(args) {
      if (args.url && args.url.startsWith("/mock/")) {
        const data = mockInterceptor(args);
        if (data !== null) {
          return {
            ...args,
            success: (res) => {
              res.data = data;
              res.statusCode = 200;
            },
            fail: () => {},
          };
        }
      }
      return args;
    },
  });

  return { app };
}
