// Attēli un ailītes. Šeit NAV pareizo atbilžu: šo failu redz arī studenti.
// b = ailītes [x, y, platums, augstums], t = punkti, uz kuriem rāda līnija, v = cik plats izgriezums rādāms palielinājumā
var PICS = (function () {
  function pic(id, title, img, w, h, oy, rows) {
    return { id: id, title: title, img: img, w: w, h: h, boxes: rows.map(function (r, i) {
      var id2 = id + (i + 1), kinds = r.k || ['name'];
      return { n: i + 1, b: [r.b[0], r.b[1] - oy, r.b[2], r.b[3]],
        t: r.t.map(function (p) { return [p[0], p[1] - oy]; }), v: r.v || 230, hint: r.h || '',
        fields: kinds.map(function (k) { return { id: kinds.length > 1 ? id2 + k[0] : id2, kind: k }; }) };
    }) };
  }
  var B = function (x, y, w, h, tx, ty, v, t2) { return { b: [x, y, w, h], t: t2 ? [[tx, ty], t2] : [[tx, ty]], v: v }; };
  var R = function (y, ty, v, tx) { return { b: [37, y, 177, 67], t: [[tx || 325, ty]], v: v, k: ['name', 'count', 'range'], h: 'Mugurkaula daļa, skriemeļu skaits un apzīmējums' }; };
  var L = function (x, y, w, h, tx, ty, v, hint) { return { b: [x, y, w, h], t: [[tx, ty]], v: v, k: ['curve'], h: hint }; };
  return [
    pic('k', 'Skeleta kauli', 'img/skelets.jpg', 865, 994, 160, [
      B(533, 188, 174, 49, 453, 212), B(142, 261, 174, 49, 375, 349), B(588, 293, 174, 49, 504, 377), B(90, 342, 174, 49, 431, 411, 260),
      B(611, 394, 174, 49, 545, 444), B(84, 422, 174, 49, 366, 465, 260), B(61, 503, 174, 49, 431, 547), B(635, 503, 174, 49, 563, 569, 170),
      B(44, 584, 189, 49, 376, 592, 260), B(640, 584, 174, 49, 585, 598, 170), B(36, 665, 174, 49, 425, 611, 230), B(52, 746, 174, 49, 255, 729, 170),
      B(126, 829, 174, 49, 376, 770, 300), B(558, 822, 174, 49, 482, 846), B(556, 921, 174, 49, 495, 945, 230), B(135, 931, 174, 49, 388, 956, 230),
      B(553, 1019, 174, 49, 492, 1078, 190)]),
    pic('s', 'Mugurkauls', 'img/mugurkauls.jpg', 865, 949, 205, [
      R(283, 317, 300), L(418, 296, 161, 64, 372, 328, 300, 'Izliekums uz priekšu'), R(498, 532, 330),
      L(374, 499, 169, 64, 330, 531, 330, 'Izliekums uz atpakaļu'), R(750, 783, 300), L(420, 719, 161, 64, 375, 751, 300, 'Izliekums uz priekšu'),
      R(911, 945, 240, 262), R(1015, 1048, 200, 264), B(438, 822, 143, 42, 644, 823, 200), B(417, 943, 143, 42, 627, 964, 260), B(429, 1030, 144, 42, 666, 1051, 200)]),
    pic('m', 'Muskuļi un cīpslas', 'img/muskuli.jpg', 1035, 1168, 212, [
      B(384, 370, 209, 30, 330, 436, 200), B(79, 407, 108, 49, 262, 505, 280), B(451, 437, 112, 30, 411, 491), B(56, 514, 85, 48, 190, 580, 200),
      B(462, 522, 85, 48, 420, 582, 200), B(45, 580, 91, 48, 277, 642, 260), B(30, 646, 97, 48, 160, 681, 170), B(28, 716, 91, 48, 175, 714, 170),
      B(67, 926, 117, 48, 236, 909, 280), B(99, 1099, 85, 48, 240, 1123, 260), B(817, 389, 104, 30, 769, 451, 230), B(874, 437, 112, 30, 836, 490),
      B(888, 503, 88, 48, 849, 568, 200), B(893, 570, 110, 48, 787, 617, 280), B(906, 638, 89, 48, 751, 648, 280), B(906, 708, 114, 48, 875, 716, 170),
      B(858, 897, 91, 48, 785, 794, 280), B(848, 966, 144, 48, 776, 932, 230, [800, 921]), B(849, 1092, 143, 30, 797, 1107, 230), B(833, 1206, 142, 47, 780, 1247, 230)])
  ];
})();
function fieldsOf(pic) { var o = []; pic.boxes.forEach(function (b) { b.fields.forEach(function (f) { o.push({ id: f.id, kind: f.kind, n: b.n }); }); }); return o; }
