// CRTLock — эффект выключения кинескопа (Cyanide RepoTweaks, iPhone 15 Pro Max, iOS 27.0)
// ЧТО ДЕЛАЕТ: проигрывает одноразовую 350-мс анимацию на весь экран поверх всего (слой в окне
// SystemAperture): вспышка (0–40 мс) → вертикальное сжатие чёрной шторки к центру (40–160 мс) →
// белая линия 2 pt с свечением (160–220 мс) → сжатие в точку (220–290 мс) → затухание (290–350 мс).
// Вся анимация — нативные CAKeyframeAnimation в render server; оверлей удаляется через
// performSelector:afterDelay: (main runloop SpringBoard).
//
// ОГРАНИЧЕНИЯ:
// 1. Событие блокировки недоступно: эффект проигрывается как предпросмотр при применении
//    (crt_preview=true). Боевой триггер требует SpringBoard-твика с хуком.
// 2. Кадр закрывается чёрной шторкой, сжимающейся к центру (без снапшота чужого приложения).
// 3. Always-On Display не обрабатывается, пробуждение и шум не реализованы.
//
// @param: switch | crt_enabled | Включить CRTLock | true
// @param: switch | crt_preview | Предпросмотр при применении | true
// @param: text | crt_preset | Пресет (classic, terminal, cyberpunk, minimal, vintage) | classic
// @param: slider | crt_duration | Длительность, мс | 350 | 150-1000
// @param: slider | crt_line | Ширина линии, pt | 2 | 1-6
// @param: slider | crt_glow | Свечение, % | 60 | 0-100
// @param: switch | crt_rgb_split | Расхождение цветовых каналов | true
// @param: switch | crt_wake | Обратная анимация при пробуждении | false

(function () {
    "use strict";
    var cfg_enabled = (typeof crt_enabled !== "undefined") ? !!crt_enabled : true;
    var cfg_preview = (typeof crt_preview !== "undefined") ? !!crt_preview : true;
    var cfg_preset = (typeof crt_preset !== "undefined") ? String(crt_preset).trim().toLowerCase() : "classic";
    var cfg_duration = (typeof crt_duration !== "undefined") ? Number(crt_duration) : 350;
    var cfg_line = (typeof crt_line !== "undefined") ? Number(crt_line) : 2;
    var cfg_glow = (typeof crt_glow !== "undefined") ? Number(crt_glow) : 60;
    var cfg_rgb = (typeof crt_rgb_split !== "undefined") ? !!crt_rgb_split : true;
    var TAG = 4301, T0 = Date.now();

    function isPtr(v) { if (v === null || v === undefined) return false; if (typeof v === "number") return v !== 0; if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0"; return true; }
    function cls(n) { try { return r_class(String(n)); } catch (e) { return 0; } }
    function M(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (e) { return 0; } }
    function S(x) { try { return r_nsstr(String(x)); } catch (e) { return 0; } }
    function say(m) { try { log("[CRTLock] " + m); } catch (e) {} }
    function cnt(a) { var c = parseInt(M(a, "count")); return isFinite(c) ? c : 0; }
    function at(a, i) { return M(a, "objectAtIndex:", i); }
    function DB(v) { var b = new ArrayBuffer(8), d = new DataView(b); d.setFloat64(0, Number(v), true); var h = ""; for (var i = 7; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function FB(v) { var b = new ArrayBuffer(4), d = new DataView(b); d.setFloat32(0, Number(v), true); var h = ""; for (var i = 3; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    var _C = {}, _L = {}, _N = {}, _NF = {};
    function C(n) { var k = String(n); if (!_C[k]) _C[k] = cls(k); return _C[k]; }
    function L(x) { var k = String(x); if (!_L[k]) _L[k] = S(k); return _L[k]; }
    var B64C = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    function b64bytes(hex) {
        var bytes = [];
        for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
        var out = "";
        for (var j = 0; j < bytes.length; j += 3) {
            var a = bytes[j], b = j + 1 < bytes.length ? bytes[j + 1] : 0, c = j + 2 < bytes.length ? bytes[j + 2] : 0;
            var n = (a << 16) | (b << 8) | c;
            out += B64C.charAt((n >> 18) & 63) + B64C.charAt((n >> 12) & 63) + (j + 1 < bytes.length ? B64C.charAt((n >> 6) & 63) : "=") + (j + 2 < bytes.length ? B64C.charAt(n & 63) : "=");
        }
        return out;
    }
    function f64le(v) {
        var b = new ArrayBuffer(8), d = new DataView(b);
        d.setFloat64(0, Number(v), true);
        var h = "";
        for (var i = 0; i < 8; i++) h += ("0" + d.getUint8(i).toString(16)).slice(-2);
        return h;
    }
    // один NSData на всю геометрию
    var PK = { hex: "", data: 0, base: 0, ready: false }, _NV = {};
    function pkD(v) { var off = PK.hex.length / 2; PK.hex += f64le(v); return off; }
    function pkRectAt(x, y, w, h) { var o = pkD(x); pkD(y); pkD(w); pkD(h); return o; }
    function pkPointAt(x, y) { var o = pkD(x); pkD(y); return o; }
    function pkSizeAt(w, h) { var o = pkD(w); pkD(h); return o; }
    function pkCommit() {
        if (PK.ready) return;
        PK.data = M(M(C("NSData"), "alloc"), "initWithBase64EncodedString:options:", S(b64bytes(PK.hex)), 0);
        if (isPtr(PK.data)) { PK.base = parseInt(M(PK.data, "bytes"), 16); PK.ready = true; }
    }
    function CT(type) { if (!_N[type]) { var t = L(type); _N[type] = t ? M(t, "UTF8String") : 0; } return _N[type]; }
    var T_RECT = "{CGRect={CGPoint=dd}{CGSize=dd}}", T_PT = "{CGPoint=dd}", T_SZ = "{CGSize=dd}";
    function valAt(off, type) {
        var k = type + ":" + off;
        if (_NV[k]) return _NV[k];
        pkCommit();
        if (!PK.ready) return 0;
        var ct = CT(type);
        if (!isPtr(ct)) return 0;
        var v = M(C("NSValue"), "valueWithBytes:objCType:", "0x" + (PK.base + off).toString(16), ct);
        if (isPtr(v)) _NV[k] = v;
        return v;
    }
    function nvRect(o) { return valAt(o, T_RECT); }
    function nvPoint(o) { return valAt(o, T_PT); }
    function nvSize(o) { return valAt(o, T_SZ); }
    function numF(v) { var k = String(Number(v)); if (!_NF[k]) _NF[k] = M(C("NSNumber"), "numberWithDouble:", DB(v)); return _NF[k]; }
    function arrF(xs) {
        var a = M(C("NSMutableArray"), "array");
        for (var i = 0; i < xs.length; i++) { var n = numF(xs[i]); if (isPtr(n)) M(a, "addObject:", n); }
        return a;
    }
    function setK(o, k, v) { if (!isPtr(o) || !isPtr(v)) return 0; return M(o, "setValue:forKey:", v, L(k)); }
    function hexColor(hex, a) {
        var h = String(hex || "").replace("#", "");
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0;
        return M(C("UIColor"), "colorWithRed:green:blue:alpha:",
            DB(parseInt(h.substr(0, 2), 16) / 255), DB(parseInt(h.substr(2, 2), 16) / 255), DB(parseInt(h.substr(4, 2), 16) / 255), DB(a === undefined ? 1 : a));
    }
    function keyAnim(path, values, keyTimes, duration) {
        var a = M(C("CAKeyframeAnimation"), "animationWithKeyPath:", L(path));
        if (!isPtr(a)) return 0;
        if (keyTimes) M(a, "setKeyTimes:", keyTimes);
        if (isPtr(values)) M(a, "setValues:", values);
        M(a, "setDuration:", DB(duration));
        M(a, "setBeginTime:", DB(0));
        M(a, "setFillMode:", L("forwards"));
        M(a, "setRemovedOnCompletion:", 0);
        return a;
    }
    function mkView(frameOff) {
        var v = M(M(C("UIView"), "alloc"), "init");
        if (!isPtr(v)) return 0;
        setK(v, "frame", nvRect(frameOff));
        M(v, "setUserInteractionEnabled:", 0);
        return v;
    }

    var presets = {
        classic:   { line: "#FFFFFF", flash: "#FFFFFF", glow: 1.0, shutter: "#000000" },
        terminal:  { line: "#39FF14", flash: "#39FF14", glow: 1.0, shutter: "#001100" },
        cyberpunk: { line: "#00F0FF", flash: "#FF0055", glow: 1.0, shutter: "#05000A" },
        minimal:   { line: "#FFFFFF", flash: "#FFFFFF", glow: 0.0, shutter: "#000000" },
        vintage:   { line: "#FFE9B0", flash: "#FFE9B0", glow: 0.7, shutter: "#0A0700" }
    };
    var P = presets[cfg_preset] || presets.classic;

    say("start preset=" + cfg_preset);
    var uiapp = M(C("UIApplication"), "sharedApplication");
    if (!isPtr(uiapp)) { say("no UIApplication"); return; }

    var arr = M(M(uiapp, "connectedScenes"), "allObjects");
    var n = cnt(arr), ctl = 0;
    for (var i = 0; i < n && i < 6; i++) {
        var sc = at(arr, i);
        if (isPtr(sc) && r_responds(sc, "systemApertureController")) {
            var c = M(sc, "systemApertureController");
            if (isPtr(c)) { ctl = c; break; }
        }
    }
    var rv = isPtr(ctl) ? M(M(M(ctl, "window"), "rootViewController"), "view") : 0;
    if (!isPtr(rv)) { say("aperture root view not found"); return; }
    say("rv t=" + (Date.now() - T0));

    var prev = M(rv, "viewWithTag:", TAG);
    if (isPtr(prev)) M(prev, "removeFromSuperview");

    if (!cfg_enabled) { say("disabled"); return; }
    if (!cfg_preview) { say("preview off: боевой триггер блокировки недоступен"); return; }

    var W = 430, H = 932;
    var dur = Math.max(150, Math.min(1000, cfg_duration)) / 1000;
    var linePt = Math.max(1, Math.min(6, cfg_line));
    var glow = Math.max(0, Math.min(100, cfg_glow)) / 100 * P.glow;

    // геометрия: все pkD строго до первого valAt
    var G = {};
    G.full = pkRectAt(0, 0, W, H);
    G.lineRect = pkRectAt(0, 0, W, linePt * 3);
    G.rgbRect = pkRectAt(0, 0, W, linePt);
    G.anchor = pkPointAt(0.5, 0.5);
    G.center = pkPointAt(W / 2, H / 2);
    G.centerL = pkPointAt(W / 2 - 3, H / 2);
    G.centerR = pkPointAt(W / 2 + 3, H / 2);
    G.shadow = pkSizeAt(0, 0);

    // массивы значений переиспользуются между анимациями
    var valScale = arrF([1, 1, 0.02, 0.02]);
    var ktScale = arrF([0, 0.629, 0.829, 1]);
    var valLineAlpha = arrF([0, 0, 1, 1, 0]);
    var valRgbAlpha = arrF([0, 0, 0.75, 0.75, 0]);
    var ktAlpha = arrF([0, 0.30, 0.457, 0.829, 1]);

    var colFlash = hexColor(P.flash, 0.22);
    var colShutter = hexColor(P.shutter, 1);
    var colLine = hexColor(P.line, 1);
    say("prep t=" + (Date.now() - T0));

    var ov = M(M(C("UIView"), "alloc"), "init");
    if (!isPtr(ov)) { say("no overlay"); return; }
    setK(ov, "frame", nvRect(G.full));
    M(ov, "setTag:", TAG);
    M(ov, "setClipsToBounds:", 1);

    // 1. вспышка (0–40 мс)
    var flash = mkView(G.full);
    M(flash, "setBackgroundColor:", colFlash);
    var fl = M(flash, "layer");
    var fa = keyAnim("opacity", arrF([0, 1, 0, 0]), arrF([0, 0.06, 0.114, 1]), dur);
    if (isPtr(fa)) M(fl, "addAnimation:forKey:", fa, L("crtFlash"));
    M(ov, "addSubview:", flash);

    // 2. чёрная шторка, сжимающаяся по вертикали к центру (40–160 мс)
    var shutter = mkView(G.full);
    M(shutter, "setBackgroundColor:", colShutter);
    var shl = M(shutter, "layer");
    setK(shl, "anchorPoint", nvPoint(G.anchor));
    setK(shl, "position", nvPoint(G.center));
    var sa = keyAnim("transform.scale.y", arrF([1, 1, linePt / H, linePt / H]), arrF([0, 0.114, 0.457, 1]), dur);
    if (isPtr(sa)) M(shl, "addAnimation:forKey:", sa, L("crtShutter"));
    M(ov, "addSubview:", shutter);
    say("shutter t=" + (Date.now() - T0));

    // 3. белая линия + свечение: появляется к 160 мс, сжимается в точку, гаснет
    var line = mkView(G.lineRect);
    M(line, "setBackgroundColor:", colLine);
    setK(line, "center", nvPoint(G.center));
    var ll = M(line, "layer");
    M(ll, "setCornerRadius:", DB(linePt * 1.5));
    if (glow > 0) {
        M(ll, "setShadowColor:", M(colLine, "CGColor"));
        M(ll, "setShadowOpacity:", FB(glow));
        M(ll, "setShadowRadius:", DB(12 * glow + 2));
        setK(ll, "shadowOffset", nvSize(G.shadow));
    }
    M(ll, "setMasksToBounds:", 0);
    var la = keyAnim("transform.scale.x", valScale, ktScale, dur);
    if (isPtr(la)) M(ll, "addAnimation:forKey:", la, L("crtLineScale"));
    var lo = keyAnim("opacity", valLineAlpha, ktAlpha, dur);
    if (isPtr(lo)) M(ll, "addAnimation:forKey:", lo, L("crtLineAlpha"));
    M(ov, "addSubview:", line);
    say("line t=" + (Date.now() - T0));

    // 4. RGB-расхождение
    if (cfg_rgb) {
        var offs = [-3, 3], cols = ["#FF0040", "#00C8FF"], pts = [G.centerL, G.centerR];
        for (var k = 0; k < 2; k++) {
            var cl = mkView(G.rgbRect);
            var clc = hexColor(cols[k], 1);
            M(cl, "setBackgroundColor:", clc);
            setK(cl, "center", nvPoint(pts[k]));
            var cll = M(cl, "layer");
            M(cll, "setShadowColor:", M(clc, "CGColor"));
            M(cll, "setShadowOpacity:", FB(0.8));
            M(cll, "setShadowRadius:", DB(8));
            setK(cll, "shadowOffset", nvSize(G.shadow));
            var ca1 = keyAnim("transform.scale.x", valScale, ktScale, dur);
            if (isPtr(ca1)) M(cll, "addAnimation:forKey:", ca1, L("crtChScale"));
            var ca2 = keyAnim("opacity", valRgbAlpha, ktAlpha, dur);
            if (isPtr(ca2)) M(cll, "addAnimation:forKey:", ca2, L("crtChAlpha"));
            M(ov, "addSubview:", cl);
            M(cl, "release");
        }
    }

    say("rgb t=" + (Date.now() - T0));
    M(rv, "addSubview:", ov);
    say("added t=" + (Date.now() - T0));
    say("overlay added tag=" + TAG + " dur=" + Math.round(dur * 1000) + " line=" + linePt + " glow=" + glow.toFixed(2) + " rgb=" + (cfg_rgb ? 1 : 0));

    var sel = 0;
    try { sel = r_sel("removeFromSuperview"); } catch (e) {}
    if (isPtr(sel)) M(ov, "performSelector:withObject:afterDelay:", sel, 0, DB(dur + 0.5));
    say("done remove scheduled in " + (dur + 0.5).toFixed(2) + "s");
    M(flash, "release");
    M(shutter, "release");
    M(line, "release");
    M(ov, "release");
    if (isPtr(PK.data)) M(PK.data, "release");
})();
