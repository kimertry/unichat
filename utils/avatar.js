const avatarList = [
  "coo.png", "hello.png", "安详.png", "暴躁.png", "超开心.png",
  "调皮.png", "饿了.png", "感动.png", "乖巧.png", "哈哈.png",
  "害羞.png", "含蓄.png", "喊.png", "嘿.png", "嘿嘿 (2).png",
  "嘿嘿.png", "惊喜.png", "惊讶.png", "开心.png", "了解.png",
  "脸红.png", "难过.png", "难受.png", "哦吼.png", "强壮.png",
  "认真的？.png", "生气.png", "思考.png", "疼.png", "哇哦.png",
  "无语.png", "疑问 (2).png", "疑问.png", "晕.png", "眨眼.png",
  "皱眉.png", "尊都.png", "logo.png"
];

global.getAvatarById = function(id) {
  if (!id) return "/static/avatars/default.jpg";
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarList.length;
  const filename = avatarList[index];
  return "/static/" + filename;
};
