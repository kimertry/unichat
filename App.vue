<script>
export default {
  onLaunch() {
    console.log("App Launch");
  },
  onShow() {
    console.log("App Show");
  },
  onHide() {
    console.log("App Hide");
  },
};
</script>

<style lang="scss">
@import "./uni.scss";

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

page {
  background-color: #f5f5f5;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    Arial, sans-serif;
}

image {
  will-change: transform;
}
</style>
