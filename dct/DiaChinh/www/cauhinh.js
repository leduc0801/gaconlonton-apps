// Icon chính của app (anh Đức chọn) đứng đầu; các icon còn lại là icon phụ đổi được trong Cài đặt.
window.ICON_PRIMARY = "A";
window.ICON_OPTS = ["A", "B", "C", "D", "E"].sort((a, b) => (b === window.ICON_PRIMARY) - (a === window.ICON_PRIMARY)).map(k => [k]);
