// SnowFall — снег на домашнем экране (Cyanide QuickLoader, iPhone 15 Pro Max, iOS 27.0)
// Обои → снег → иконки и виджеты. Сугроб лежит поверх стекла дока.
// Оба слоя скрываются с SBHomeScreenWindow и удаляются при повторном применении (1337, 1338).
// Снег анимирует CAEmitterLayer без JS-таймеров. Лимит QuickLoader — 15 с.
// Пресеты: snow, blizzard, sakura, leaves, rain, fireflies, ash, stardust.
//
// @param: switch | snow_enabled | Включить SnowFall | true
// @param: text | snow_preset | Пресет (snow, blizzard, sakura, leaves, rain, fireflies, ash, stardust) | snow
// @param: slider | snow_count | Частиц | 200 | 10-300
// @param: slider | snow_speed | Скорость | 1 | 0.2-3
// @param: slider | snow_size | Размер, pt | 1 | 0.5-4
// @param: slider | snow_wind | Ветер | 0.3 | -2-2
// @param: slider | snow_opacity | Непрозрачность, % | 80 | 0-100
// @param: switch | snow_over_icons | Снег поверх иконок | false
// @param: switch | snow_dock_drift | Сугроб на доке | true

(function () {
    "use strict";
    var cfg_enabled = (typeof snow_enabled !== "undefined") ? !!snow_enabled : true;
    var cfg_preset = (typeof snow_preset !== "undefined") ? String(snow_preset).trim().toLowerCase() : "snow";
    var cfg_count = (typeof snow_count !== "undefined") ? Number(snow_count) : 200;
    var cfg_speed = (typeof snow_speed !== "undefined") ? Number(snow_speed) : 1;
    var cfg_size = (typeof snow_size !== "undefined") ? Number(snow_size) : 1;
    var cfg_wind = (typeof snow_wind !== "undefined") ? Number(snow_wind) : 0.3;
    var cfg_opacity = (typeof snow_opacity !== "undefined") ? Number(snow_opacity) : 80;
    var cfg_over = (typeof snow_over_icons !== "undefined") ? !!snow_over_icons : false;
    var cfg_drift = (typeof snow_dock_drift !== "undefined") ? !!snow_dock_drift : true;

    var SPR_DOT = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABFElEQVR4nKWT0YrCUAxEj+XuVkVFF3YfBJ/8/x9TWIt1bV2llZQJBGkRMSBtTWbuZJI7atuWgUhApvcGuA0VPcYEGAN5yBv4AtRANUSQATNgoecU+FDuCpyBE3DUs3kkmAFf+i2BuVSg00ugCBgjIgXZC4F/gG9gpf+R7APwGVoyVZUTjKVgKfBaRKYCne5k/2rnzwmSpE4FWAm8EZnFPig5qrYzOcm8JMNynTQXeBs8KpTLVdthM96MFJbkKrcr9eyyvYVSuYtqDdOksCRnFR2CYUUwcadcqVrD3HwKtZajCKOqesa4V81JGJzA3fVvG5V99y3Sr3LdSsdNNFYLa8kkPlvlLkY9t/Gly9RHECf09DrfARKRY5D2C3nNAAAAAElFTkSuQmCC";
    var SPR_PETAL = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAb0lEQVR4nGNgGGjAiE/y////W+AKGRl9sKlhIkYzNj5eA/7///8an8vwGvAfovkkMa7CMOA/ETajq2EiRTM2tUwMFAImGIORkVGUWE3IaplwSRCjGcMAJAXmDFgAtsTEhEMh0d7BGYjotuFKygMPALouKRhNLlfqAAAAAElFTkSuQmCC";
    var SPR_STREAK = "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAcCAYAAABGdB6IAAAAeklEQVR4nI2R2wbDQBRFdyIPMbkp/f//K6FylbeJXauEHprFcljOMGOKnLOulMwGVRGezM2hlvQgvBwGNINDj6Z36NB0YWjRtNX1DpKacCOhSeGR9HdjQ/N53I5mv7exolnDIz8bC5olDDOa2WFCMzkckt6E4/tRI1MnQ1EqVST71RIAAAAASUVORK5CYII=";
    var SPR_RING = "iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABN0lEQVR4nK2UMWrDQBBFn6S4iwPGBhGBcekmpHLjC6TSGXKBnCcXSJ/OVS7gJlVIo9IYFAwOBludiBQG/oZFOMjGGlgkzcz/O7N/VkFd13RhVy3xHhDp/QcozyXqAyNgCFzLVwDfwBY4tBGFQAxMgTs9Y8U2QAZ86mnflQMGjTO6BWbAA5ACFlwpNrF8YAG8Ae/A17GK+qrASJ6AF2AJ5IonwFwx1F7h2vSJRmonFckr8AHsFB94pKnaWzkiOxOnzlAV1arESNbAXmst31I5U2F6PlEkdWLtkquSyqu4ki9XTixM5BNdbKE3bIUknehgB42NQvkS5WyEMexfYqlhyySxqXMPjIEbrbF8c+VkwpRN1bYatoUncXJE/kfgWbmG6XYggwZRZ1cE2dmX9j8iZyf/RtqITrZf9QpsUuwKIMMAAAAASUVORK5CYII=";
    var SPR_FLAKE = "iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAACVUlEQVR42o2WW2/TQBCFv/XaTp2GkkIqEAKpwEvF//8tCB64BBDQplyS4pDEN17OSqPFjmxplbF3ds5czszGdV3Hkccx7hk0kh4xbFdsKP5m1ygAgATw0skkJ9prgQaogFpyMyYC63UC5MApcA48kAxQAj+BX5L3Q5GkkfFEKwUmwD3gEfAMeALMpfsb+Ap8Bq6BO4HUiq4NIM4UOaSkAM6AhYw+BR4DD7UH8Bf4AXwHvgjsFthorxHIfwATGX4JXAHPgQtgZuqAyf8fYAV8AN4A7wS0DwBplPuJPH0BvAIu9X4iXWeYUwM7OVQAB6XuTrIDOguQy9O5UjQD7gvgTOBBv5aXG8kz6cwl70Phg1eZNs71myhED0wNgKVpKKrXe2JshBQdEgMwFQ2nMpbrt5DsDcu8vhWRrrWRAS4xRasFVojzC6UoeO56KD2RzkJnCu2F5iNRwSpgq6Llyntgj++ZN0H20rnQmVw2trLZpVJu9WEn9JAGZ8YCPaOilU5IX2BWFZrNsihEsgZuxO+piSCLACo11Vq6N5Ir2XIYbjvjwUpN48SGS+X4VCDISKmm+gi81ZmVyYADXBrldSclp2ax82WhhkN6t8B74LWMf9LZXTzsOuVzH0WTGRq26lA7Ta81IpbANwGuzXRtbA1s64eRsdU4XhrjufQP0cjeapWGKF08rjszAkqNgUwHl4ZtmBw3Gngb43ltU+R67uRw0YSuPDHsia/MVh6XcuRgnBgEsJ3qFUWmaH3U+ZVWYy+ZMQDxFeoHAJqhy34sQN9dzbF/EfHzD/nH7AanVTN2AAAAAElFTkSuQmCC";
    var SPR_DRIFT = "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";
    var TAG = 1337, DRIFT_TAG = 1338;

    // ---- lean remote toolkit (every r_class/r_nsstr/r_msg2_main is an RPC) ----
    function isPtr(v) { if (v === null || v === undefined) return false; if (typeof v === "number") return v !== 0; if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0"; return true; }
    function cls(n) { try { return r_class(String(n)); } catch (e) { return 0; } }
    function M(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (e) { return 0; } }
    function say(m) { try { log("[SnowFall] " + m); } catch (e) {} }
    function cnt(a) { var c = parseInt(M(a, "count")); return isFinite(c) ? c : 0; }
    function at(a, i) { return M(a, "objectAtIndex:", i); }
    var _C = {}, _L = {};
    function C(n) { if (!_C[n]) _C[n] = cls(n); return _C[n]; }
    function S(x) { try { return r_nsstr(String(x)); } catch (e) { return 0; } }
    function L(x) { if (!_L[x]) _L[x] = S(x); return _L[x]; }
    var B64C = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    function b64bytes(bytes) {
        var out = "";
        for (var j = 0; j < bytes.length; j += 3) {
            var a = bytes[j], b = j + 1 < bytes.length ? bytes[j + 1] : 0, c = j + 2 < bytes.length ? bytes[j + 2] : 0;
            var n = (a << 16) | (b << 8) | c;
            out += B64C.charAt((n >> 18) & 63) + B64C.charAt((n >> 12) & 63) + (j + 1 < bytes.length ? B64C.charAt((n >> 6) & 63) : "=") + (j + 2 < bytes.length ? B64C.charAt(n & 63) : "=");
        }
        return out;
    }
    function b64hex(hex) {
        var bytes = [];
        for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
        return b64bytes(bytes);
    }
    function f64le(v) {
        var b = new ArrayBuffer(8), d = new DataView(b);
        d.setFloat64(0, Number(v), true);
        var h = "";
        for (var i = 0; i < 8; i++) h += ("0" + d.getUint8(i).toString(16)).slice(-2);
        return h;
    }
    // raw numeric args for r_msg2_main: double -> bits as hex uint64, float -> bits as hex uint32
    function DB(v) { var b = new ArrayBuffer(8), d = new DataView(b); d.setFloat64(0, Number(v), true); var h = ""; for (var i = 7; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function FB(v) { var b = new ArrayBuffer(4), d = new DataView(b); d.setFloat32(0, Number(v), true); var h = ""; for (var i = 3; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function nsData(b64) {
        var str = S(b64);
        if (!isPtr(str)) return 0;
        var d = M(M(C("NSData"), "alloc"), "initWithBase64EncodedString:options:", str, 0);
        M(str, "release");
        return d;
    }
    // One RPC payload: geometry, NUL-terminated type names, cell JSON, then PNGs.
    var PK = { hex: "", images: "", data: 0, base: 0 };
    function pkOff(hexBytes) { var off = PK.hex.length / 2; PK.hex += hexBytes; return off; }
    function pkD(v) { return pkOff(f64le(v)); }
    function pkAscii(s) {
        var hex = "";
        for (var i = 0; i < s.length; i++) hex += ("0" + s.charCodeAt(i).toString(16)).slice(-2);
        return pkOff(hex + "00");
    }
    function pkImage(b64) {
        // Keep base64 blocks 3-byte aligned; replace '=' with zero bits between blocks.
        while (PK.hex.length % 6) PK.hex += "00";
        var off = PK.hex.length / 2 + PK.images.length * 3 / 4;
        PK.images += b64.replace(/=/g, "A");
        return [off, Math.floor(b64.replace(/=/g, "").length * 3 / 4)];
    }
    function pkCommit() {
        var blob = b64hex(PK.hex) + PK.images;
        PK.data = nsData(blob);
        if (parseInt(M(PK.data, "length")) !== blob.length * 3 / 4) return false;
        PK.base = parseInt(M(PK.data, "bytes"), 16);
        return PK.base > 0;
    }
    function pkPtr(off) { return "0x" + (PK.base + off).toString(16); }
    function pkData(o) { return M(C("NSData"), "dataWithBytes:length:", pkPtr(o[0]), o[1]); }
    function valAt(off, type) { return M(C("NSValue"), "valueWithBytes:objCType:", pkPtr(off), pkPtr(type)); }
    function nvRect(o) { return valAt(o[0], T_RECT); }
    function nvPoint(o) { return valAt(o[0], T_PT); }
    function nvSize(o) { return valAt(o[0], T_SZ); }
    function setK(o, k, v) { if (!isPtr(o) || !isPtr(v)) return 0; return M(o, "setValue:forKey:", v, L(k)); }

    say("start");
    var t0 = Date.now();
    var uiapp = M(C("UIApplication"), "sharedApplication");
    if (!isPtr(uiapp)) { say("no uiapp"); return; }
    var wins = M(uiapp, "windows");
    var wn = cnt(wins), homeW = 0;
    var hwCls = C("SBHomeScreenWindow");
    for (var i = 0; i < wn && i < 40; i++) {
        // SBHomeScreenWindow is usually second on this phone; try it before index 0.
        var w = at(wins, wn > 1 && i < 2 ? 1 - i : i);
        if (isPtr(hwCls) && parseInt(M(w, "isKindOfClass:", hwCls))) { homeW = w; break; }
    }
    if (!isPtr(homeW)) { say("home window not found wn=" + wn); return; }
    var hrv = M(M(homeW, "rootViewController"), "view");
    if (!isPtr(hrv)) { say("no home root view"); return; }
    var old = M(hrv, "viewWithTag:", TAG);
    if (isPtr(old)) { M(old, "removeFromSuperview"); say("old removed"); }
    var oldDrift = M(hrv, "viewWithTag:", DRIFT_TAG);
    if (isPtr(oldDrift)) M(oldDrift, "removeFromSuperview");
    if (!cfg_enabled) { say("disabled"); return; }

    var presets = {
        snow:      { spr: "flake",  color: "#FFFFFF", mult: 1.0, size: 3.8,  wind: 0.3,  life: 11,   vel: 98,  spin: 0.9, spinR: 1.5, alphaSpeed: 0.0,   yAcc: 3.2, range: 0.16 },
        blizzard:  { spr: "flake",  color: "#FFFFFF", mult: 2.0, size: 3.1,  wind: 1.9,  life: 5.5,  vel: 174, spin: 2.0, spinR: 2.0, alphaSpeed: 0.0,   yAcc: 20,  range: 0.25 },
        sakura:    { spr: "petal",  color: "#FFB7D5", mult: 0.8, size: 4.84, wind: 0.8,  life: 15.5, vel: 26,  spin: 1.4, spinR: 2.2, alphaSpeed: 0.0,   yAcc: 6,   range: 0.30 },
        leaves:    { spr: "petal",  color: "#FF8A3D", mult: 0.6, size: 5.28, wind: 1.0,  life: 13.5, vel: 30,  spin: 2.0, spinR: 2.6, alphaSpeed: 0.0,   yAcc: 8,   range: 0.35 },
        rain:      { spr: "streak", color: "#9BD4FF", mult: 1.6, size: 2.2,  wind: 0.15, life: 2.5,  vel: 420, spin: 0.0, spinR: 0.0, alphaSpeed: 0.0,   yAcc: 60,  range: 0.03 },
        fireflies: { spr: "ring",   color: "#D8FF7A", mult: 0.5, size: 3.52, wind: 0.1,  life: 8.0,  vel: 8,   spin: 0.0, spinR: 0.0, alphaSpeed: -0.11, yAcc: -1,  range: 6.28 },
        ash:       { spr: "dot",    color: "#B9B9B9", mult: 0.7, size: 1.76, wind: 0.5,  life: 17.5, vel: 20,  spin: 0.6, spinR: 1.0, alphaSpeed: 0.0,   yAcc: 5,   range: 0.30 },
        stardust:  { spr: "ring",   color: "#BFE3FF", mult: 0.6, size: 1.76, wind: 0.15, life: 6.0,  vel: 14,  spin: 0.4, spinR: 0.8, alphaSpeed: -0.03, yAcc: 2,   range: 6.28 }
    };
    if (!presets.hasOwnProperty(cfg_preset)) cfg_preset = "snow";
    var P = presets[cfg_preset], snowy = P.spr === "flake", floating = P.spr === "ring";
    var count = Math.round(Math.max(10, Math.min(300, cfg_count * P.mult)));
    var speed = Math.max(0.2, Math.min(3, cfg_speed));
    var sizePt = Math.max(0.5, Math.min(4, cfg_size)) * P.size;
    var wind = Math.max(-2, Math.min(2, cfg_wind + P.wind * 0.4));
    var opacity = Math.max(0, Math.min(100, cfg_opacity)) / 100;
    if (!isFinite(count + speed + sizePt + wind + opacity)) { say("bad settings"); return; }
    var drift = snowy && cfg_drift;
    var life = P.life / speed, travel = 120 * wind;
    var width = floating ? 430 : 560 + Math.abs(travel);
    var birthRate = count / life;
    if (snowy) {
        // Compensate for both the offscreen margins and time spent below y=932.
        var crossing = (Math.sqrt(P.vel * P.vel + 2 * P.yAcc * 940) - P.vel) / P.yAcc;
        birthRate = count * speed * width / (430 * crossing);
    }

    // Both frames share the same origin. Offset the birth strip upwind, not the layer.
    var rHolder = [pkD(0), pkD(0), pkD(430), pkD(932)];
    var pEmit = [pkD(floating ? 215 : 215 - travel / 2), pkD(floating ? 466 : -8)];
    var sEmit = [pkD(width), pkD(floating ? 932 : 8)];
    var rDrift = drift ? [pkD(0), pkD(790), pkD(430), pkD(40)] : null;
    var T_RECT = pkAscii("{CGRect={CGPoint=dd}{CGSize=dd}}"), T_PT = pkAscii("{CGPoint=dd}"), T_SZ = pkAscii("{CGSize=dd}");
    var sprPx = snowy ? 24 : (P.spr === "streak") ? 28 : floating ? 18 : 16;
    var sc = 3 * sizePt / sprPx;
    var cellCfg = {
        birthRate: birthRate,
        lifetime: life,
        velocity: P.vel * speed,
        velocityRange: P.vel * speed * 0.22,
        emissionLongitude: Math.PI / 2,
        emissionRange: P.range,
        yAcceleration: P.yAcc * speed * speed,
        xAcceleration: 2 * travel / (life * life),
        scale: sc,
        scaleRange: sc * (snowy ? 0.65 : 0.45),
        contentsScale: 3
    };
    if (snowy) cellCfg.alphaRange = 0.28;
    if (P.spin > 0) { cellCfg.spin = P.spin * speed; cellCfg.spinRange = P.spinR * speed; }
    if (P.alphaSpeed !== 0) cellCfg.alphaSpeed = P.alphaSpeed * speed;
    var json = JSON.stringify(cellCfg), cfgSlice = [pkAscii(json), json.length];
    var sprSlice = pkImage(snowy ? SPR_FLAKE : P.spr === "petal" ? SPR_PETAL : P.spr === "streak" ? SPR_STREAK : floating ? SPR_RING : SPR_DOT);
    var driftSlice = drift ? pkImage(SPR_DRIFT) : null;
    if (!pkCommit()) { M(PK.data, "release"); say("pack failed"); return; }

    var holder = M(C("UIView"), "new");
    if (!isPtr(holder)) { M(PK.data, "release"); say("no holder"); return; }
    var frame = nvRect(rHolder);
    setK(holder, "frame", frame);
    M(holder, "setUserInteractionEnabled:", 0);
    M(holder, "setTag:", TAG);
    M(holder, "setAlpha:", DB(opacity));

    var img = M(C("UIImage"), "imageWithData:", pkData(sprSlice));
    var cg = M(img, "CGImage"), cgCol = 0;
    if (!snowy) {
        var cR = parseInt(P.color.substr(1, 2), 16) / 255, cG = parseInt(P.color.substr(3, 2), 16) / 255, cB = parseInt(P.color.substr(5, 2), 16) / 255;
        var ucol = M(C("UIColor"), "colorWithRed:green:blue:alpha:", DB(cR), DB(cG), DB(cB), DB(1));
        cgCol = M(ucol, "CGColor");
    }
    say("spr=" + isPtr(cg) + " col=" + (isPtr(cgCol) || snowy));

    var em = M(C("CAEmitterLayer"), "layer");
    if (isPtr(em) && isPtr(cg)) {
        setK(em, "frame", frame);
        setK(em, "emitterPosition", nvPoint(pEmit));
        setK(em, "emitterSize", nvSize(sEmit));
        M(em, "setEmitterShape:", L("rectangle"));
        M(em, "setTimeOffset:", DB(life));
        var cell = M(C("CAEmitterCell"), "emitterCell");
        M(cell, "setContents:", cg);
        if (isPtr(cgCol)) M(cell, "setColor:", cgCol);
        var cfgObj = M(C("NSJSONSerialization"), "JSONObjectWithData:options:error:", pkData(cfgSlice), 0, 0);
        if (isPtr(cfgObj)) {
            M(cell, "setValuesForKeysWithDictionary:", cfgObj);
        } else {
            M(cell, "setBirthRate:", FB(birthRate));
            M(cell, "setLifetime:", FB(life));
            M(cell, "setVelocity:", DB(cellCfg.velocity));
            M(cell, "setEmissionLongitude:", DB(cellCfg.emissionLongitude));
            M(cell, "setEmissionRange:", DB(P.range));
            M(cell, "setYAcceleration:", DB(cellCfg.yAcceleration));
            M(cell, "setXAcceleration:", DB(cellCfg.xAcceleration));
            M(cell, "setScale:", DB(sc));
            M(cell, "setContentsScale:", DB(3));
            if (P.spin > 0) M(cell, "setSpin:", DB(cellCfg.spin));
            if (P.alphaSpeed !== 0) M(cell, "setAlphaSpeed:", FB(cellCfg.alphaSpeed));
        }
        var ca = M(C("NSArray"), "arrayWithObject:", cell);
        M(em, "setEmitterCells:", ca);
        M(M(holder, "layer"), "addSublayer:", em);
    } else say("emitter skipped");

    if (cfg_over) M(hrv, "addSubview:", holder);
    else M(hrv, "insertSubview:atIndex:", holder, 0);
    M(holder, "release");
    var cap = 0;
    if (drift) {
        var snowImage = M(C("UIImage"), "imageWithData:scale:", pkData(driftSlice), DB(3));
        if (isPtr(snowImage)) {
            // UIImageView defaults to userInteractionEnabled=NO, including on the dock.
            cap = M(M(C("UIImageView"), "alloc"), "initWithImage:", snowImage);
            setK(cap, "frame", nvRect(rDrift));
            M(cap, "setTag:", DRIFT_TAG);
            // Keep the glass rim from shining through at the default flake opacity.
            if (opacity < 0.8) M(cap, "setAlpha:", DB(opacity / 0.8));
            M(hrv, "addSubview:", cap);
            M(cap, "release");
        }
    }
    M(PK.data, "release");
    say("inserted preset=" + cfg_preset + " n=" + count + " drift=" + isPtr(cap) + " dt=" + (Date.now() - t0));
})();
