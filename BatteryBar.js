// BatteryBar — заряд на оригинальном Home Indicator (SBHomeGrabberView), без подмены.
// Cyanide RepoTweaks/QuickLoader, iPhone 15 Pro Max, iOS 27.0.
// Текущая версия: Native Color — красит оригинальную пилюлю по уровню заряда.
//
// @param: switch | bb_enabled | Включить BatteryBar | true
// @param: text | bb_mode | Режим (color, adaptive) | color
// @param: switch | bb_charging_color | Цвет при зарядке | true
// @param: switch | bb_low_power_color | Цвет в энергосбережении | true
// @param: slider | bb_opacity | Непрозрачность, % | 100 | 20-100

(function () {
    "use strict";
    var cfg_enabled = (typeof bb_enabled !== "undefined") ? !!bb_enabled : true;
    var cfg_mode = (typeof bb_mode !== "undefined") ? String(bb_mode).trim().toLowerCase() : "color";
    var cfg_charging = (typeof bb_charging_color !== "undefined") ? !!bb_charging_color : true;
    var cfg_lowpower = (typeof bb_low_power_color !== "undefined") ? !!bb_low_power_color : true;
    var cfg_opacity = (typeof bb_opacity !== "undefined") ? Number(bb_opacity) : 100;

    var calls = 0;
    function isPtr(v) { if (v === null || v === undefined) return false; if (typeof v === "number") return v !== 0; if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0"; return true; }
    function cls(n) { try { return r_class(String(n)); } catch (e) { return 0; } }
    function M(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; calls++; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (e) { return 0; } }
    function S(x) { try { return r_nsstr(String(x)); } catch (e) { return 0; } }
    function say(m) { try { log("[BatteryBar] " + m); } catch (e) {} }
    function cnt(a) { var c = parseInt(M(a, "count")); return isFinite(c) ? c : 0; }
    function at(a, i) { return M(a, "objectAtIndex:", i); }
    function DB(v) { var b = new ArrayBuffer(8), d = new DataView(b); d.setFloat64(0, Number(v), true); var h = ""; for (var i = 7; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function FB(v) { var b = new ArrayBuffer(4), d = new DataView(b); d.setFloat32(0, Number(v), true); var h = ""; for (var i = 3; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function hexToFloat(hex) { var h = String(hex).replace(/^0x/i, ""); if (h.length > 8) h = h.slice(-8); var n = parseInt(h, 16); var b = new ArrayBuffer(4), d = new DataView(b); d.setUint32(0, isFinite(n) ? n >>> 0 : 0, false); return d.getFloat32(0, false); }
    function cgColor(hex, alpha) {
        var h = String(hex).replace("#", "");
        var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
        var u = M(cls("UIColor"), "colorWithRed:green:blue:alpha:", DB(r), DB(g), DB(b), DB(alpha === undefined ? 1 : alpha));
        return isPtr(u) ? M(u, "CGColor") : 0;
    }

    if (!cfg_enabled) { say("disabled"); return; }
    say("start mode=" + cfg_mode);

    // заряд
    var pct = -1, state = 1, lowPower = false;
    var dv = M(cls("UIDevice"), "currentDevice");
    M(dv, "setBatteryMonitoringEnabled:", 1);
    var raw = M(dv, "batteryLevel");
    var lvl = (typeof raw === "string" && /^0x/i.test(raw)) ? hexToFloat(raw) : Number(raw);
    if (isFinite(lvl) && lvl >= 0) pct = Math.round(lvl * 100);
    try { state = parseInt(M(dv, "batteryState")); } catch (e) { state = 1; }
    try { lowPower = !!parseInt(M(M(cls("NSProcessInfo"), "processInfo"), "isLowPowerModeEnabled")); } catch (e) {}
    say("battery pct=" + pct + " state=" + state + " low=" + (lowPower ? 1 : 0));

    // цвет по уровню
    var color = "#30D158";
    if (cfg_charging && (state === 2 || state === 3)) color = "#32D74B";
    else if (cfg_lowpower && lowPower) color = "#FFD60A";
    else if (pct >= 0 && pct < 20) color = "#FF453A";
    else if (pct >= 0 && pct < 50) color = "#FF9F0A";
    else if (pct >= 0 && pct < 80) color = "#64D2FF";

    // окно домашнего экрана → grabber по пути дампа p11_home
    var uiapp = M(cls("UIApplication"), "sharedApplication");
    var wins = M(uiapp, "windows"), wn = cnt(wins);
    var hwCls = cls("SBHomeScreenWindow"), hw = 0;
    for (var i = 0; i < wn && i < 30; i++) {
        var w = at(wins, i);
        if (isPtr(w) && parseInt(M(w, "isKindOfClass:", hwCls)) === 1) { hw = w; break; }
    }
    if (!isPtr(hw)) { say("home window not found"); return; }
    var rv = M(M(hw, "rootViewController"), "view");
    var cur = rv, path = [1, 0, 0, 1, 0, 1, 0, 1, 0];
    for (var k = 0; k < path.length; k++) {
        var subs = M(cur, "subviews"), n = cnt(subs);
        if (path[k] >= n) { say("path miss at " + k + " n=" + n); cur = 0; break; }
        cur = at(subs, path[k]);
        if (!isPtr(cur)) { say("path null at " + k); break; }
    }
    var grabCls = cls("SBHomeGrabberView");
    if (!isPtr(cur) || parseInt(M(cur, "isKindOfClass:", grabCls)) !== 1) { say("grabber not found cur=" + isPtr(cur)); return; }
    var grab = cur;
    say("grabber calls=" + calls);

    var sv = M(grab, "subviews"), vn = cnt(sv);
    say("subviews=" + vn);
    var cg = cgColor(color, Math.max(0.2, Math.min(1, cfg_opacity / 100)));
    say("color=" + color + " cg=" + isPtr(cg));
    for (var vi = 0; vi < vn && vi < 3; vi++) {
        var v = at(sv, vi);
        var l = M(v, "layer");
        var hasBg = isPtr(M(l, "backgroundColor"));
        var hasContents = isPtr(M(l, "contents"));
        say("v" + vi + " layer=" + isPtr(l) + " bg=" + hasBg + " contents=" + hasContents);
        if (isPtr(l) && isPtr(cg)) {
            M(l, "setBackgroundColor:", cg);
        }
    }
    say("done calls=" + calls);
})();
