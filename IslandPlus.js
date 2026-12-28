// IslandPlus — расширение Dynamic Island (Cyanide QuickLoader, iPhone 15 Pro Max, iOS 27.0)
// Один твик, независимые модули: IslandSkin, IslandGlow, IslandCharge, IslandRGB, IslandWave,
// IslandPet, IslandEyes, IslandWeather.
// ЧТО ДЕЛАЕТ: в покое показывает декоративную капсулу 125.333×36.667 pt (центр по X, top 11.333,
// radius 18.333) поверх пустого острова: цвет/картинка + свечение + заряд + градиент + волна +
// питомец/глаза + снег. Всё — нативные слои и CAAnimation/CAEmitterLayer внутри одного overlay-вью
// (tag 4701) в обёртке капсулы; JS-таймеры не используются (QuickLoader-скрипт отрабатывает один раз).
//
// ОГРАНИЧЕНИЯ (честно):
// - IslandSkin: декоративное покрытие фиксированной формы; при активной капсуле (музыка/таймер/
//   звонок/раскрытие) системное содержимое рисуется поверх (z-order: overlay вставлен atIndex:0),
//   поэтому покрытие скрывается само, но БЕЗ анимированных переходов 80/200/150 мс — для них нужен
//   живой JS-цикл, который умирает при уходе Cyanide в фон. Требует проверки на устройстве.
// - Реальные вырезы камеры/датчиков не перекрашиваются.
// - IslandCharge: доля заряда показана заполнением нижней кромки (без CGPath дугу периметра не
//   построить); значение заряда читается в момент применения — обновление при следующем применении.
// - IslandRGB: conic-градиент в кольце-маске (толщина), цикл цветов CAKeyframeAnimation.
// - IslandWave: декоративная анимация полос, НЕ аудио-спектр (аудиоданных в QuickLoader нет).
// - IslandPet: пиксельные спрайты, ходьба вдоль капсулы (без случайных действий/событий);
//   если включены и Pet, и Eyes — Pet важнее, Eyes пропускается.
// - IslandEyes: два глаза с зрачками, моргание; без реакции на наклон.
// - IslandWeather: снег частицами CAEmitterLayer, только в покое (под системной капсулой).
// - Применение идемпотентно: старый overlay (tag 4701) удаляется перед созданием нового.
//
// @param: switch | island_enabled | Включить IslandPlus | true
// @param: switch | island_skin | IslandSkin: покрытие пустого острова | true
// @param: color | island_color | Цвет покрытия | #FF0055
// @param: text | island_texture | IslandSkin: картинка (имя файла, пусто = цвет) | 
// @param: switch | island_texture_fit | IslandSkin: заполнить с обрезкой | false
// @param: switch | island_glow | IslandGlow: внешнее свечение | true
// @param: color | island_glow_color | IslandGlow: цвет | #8B5CFF
// @param: slider | island_glow_radius | IslandGlow: радиус, pt | 12 | 0-30
// @param: slider | island_glow_intensity | IslandGlow: интенсивность, % | 65 | 0-100
// @param: slider | island_glow_expand | IslandGlow: расширение, pt | 2 | 0-10
// @param: slider | island_glow_period | IslandGlow: период дыхания, с | 3 | 0-10
// @param: switch | island_charge | IslandCharge: заряд | true
// @param: slider | island_charge_width | IslandCharge: толщина, pt | 2.5 | 1-5
// @param: switch | island_charge_only_charging | IslandCharge: только при зарядке | false
// @param: switch | island_charge_hide_full | IslandCharge: скрывать при 100% | true
// @param: switch | island_rgb | IslandRGB: градиент по контуру | false
// @param: slider | island_rgb_thickness | IslandRGB: толщина, pt | 2 | 1-5
// @param: slider | island_rgb_speed | IslandRGB: скорость смены, с | 2 | 0.5-8
// @param: text | island_rgb_preset | IslandRGB: пресет (rainbow, cyberpunk, aurora, lava, ice, sakura, toxic, sunset) | rainbow
// @param: switch | island_wave | IslandWave: волна (декоративная) | false
// @param: slider | island_wave_bars | IslandWave: полос | 12 | 4-24
// @param: slider | island_wave_height | IslandWave: высота, pt | 8 | 2-14
// @param: slider | island_wave_speed | IslandWave: скорость | 1 | 0.2-3
// @param: switch | island_pet | IslandPet: питомец | false
// @param: text | island_pet_type | IslandPet: вид (cat_black, cat_white, cat_orange, capybara, frog, ghost, axolotl, robot, dragon) | cat_black
// @param: slider | island_pet_size | IslandPet: размер | 1 | 0.5-2
// @param: slider | island_pet_speed | IslandPet: скорость | 1 | 0.2-3
// @param: switch | island_weather | IslandWeather: частицы (снег) | false
// @param: slider | island_weather_intensity | IslandWeather: интенсивность | 50 | 0-100
// @param: switch | island_eyes | IslandEyes: глаза | false
// @param: switch | island_eyes_blink | IslandEyes: моргание | true

(function () {
    "use strict";
    var cfg = {
        enabled: (typeof island_enabled !== "undefined") ? !!island_enabled : true,
        skin: (typeof island_skin !== "undefined") ? !!island_skin : true,
        color: (typeof island_color !== "undefined") ? String(island_color).trim() : "#FF0055",
        texture: (typeof island_texture !== "undefined") ? String(island_texture).trim() : "",
        textureFit: (typeof island_texture_fit !== "undefined") ? !!island_texture_fit : false,
        glow: (typeof island_glow !== "undefined") ? !!island_glow : true,
        glowColor: (typeof island_glow_color !== "undefined") ? String(island_glow_color).trim() : "#8B5CFF",
        glowRadius: (typeof island_glow_radius !== "undefined") ? Number(island_glow_radius) : 12,
        glowIntensity: (typeof island_glow_intensity !== "undefined") ? Number(island_glow_intensity) : 65,
        glowExpand: (typeof island_glow_expand !== "undefined") ? Number(island_glow_expand) : 2,
        glowPeriod: (typeof island_glow_period !== "undefined") ? Number(island_glow_period) : 3,
        charge: (typeof island_charge !== "undefined") ? !!island_charge : true,
        chargeWidth: (typeof island_charge_width !== "undefined") ? Number(island_charge_width) : 2.5,
        chargeOnlyCharging: (typeof island_charge_only_charging !== "undefined") ? !!island_charge_only_charging : false,
        chargeHideFull: (typeof island_charge_hide_full !== "undefined") ? !!island_charge_hide_full : true,
        rgb: (typeof island_rgb !== "undefined") ? !!island_rgb : false,
        rgbThickness: (typeof island_rgb_thickness !== "undefined") ? Number(island_rgb_thickness) : 2,
        rgbSpeed: (typeof island_rgb_speed !== "undefined") ? Number(island_rgb_speed) : 2,
        rgbPreset: (typeof island_rgb_preset !== "undefined") ? String(island_rgb_preset).trim().toLowerCase() : "rainbow",
        wave: (typeof island_wave !== "undefined") ? !!island_wave : false,
        waveBars: (typeof island_wave_bars !== "undefined") ? Number(island_wave_bars) : 12,
        waveHeight: (typeof island_wave_height !== "undefined") ? Number(island_wave_height) : 8,
        waveSpeed: (typeof island_wave_speed !== "undefined") ? Number(island_wave_speed) : 1,
        pet: (typeof island_pet !== "undefined") ? !!island_pet : false,
        petType: (typeof island_pet_type !== "undefined") ? String(island_pet_type).trim().toLowerCase() : "cat_black",
        petSize: (typeof island_pet_size !== "undefined") ? Number(island_pet_size) : 1,
        petSpeed: (typeof island_pet_speed !== "undefined") ? Number(island_pet_speed) : 1,
        weather: (typeof island_weather !== "undefined") ? !!island_weather : false,
        weatherIntensity: (typeof island_weather_intensity !== "undefined") ? Number(island_weather_intensity) : 50,
        eyes: (typeof island_eyes !== "undefined") ? !!island_eyes : false,
        eyesBlink: (typeof island_eyes_blink !== "undefined") ? !!island_eyes_blink : true
    };
    var TAG = 4701, W = 125.3333, H = 36.6667, RAD = 18.3333;
    var BUNDLE_ID = "app.coconut8095.rose7235";
    var WEATHER_DOT_B64 = "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABFElEQVR4nKWT0YrCUAxEj+XuVkVFF3YfBJ/8/x9TWIt1bV2llZQJBGkRMSBtTWbuZJI7atuWgUhApvcGuA0VPcYEGAN5yBv4AtRANUSQATNgoecU+FDuCpyBE3DUs3kkmAFf+i2BuVSg00ugCBgjIgXZC4F/gG9gpf+R7APwGVoyVZUTjKVgKfBaRKYCne5k/2rnzwmSpE4FWAm8EZnFPig5qrYzOcm8JMNynTQXeBs8KpTLVdthM96MFJbkKrcr9eyyvYVSuYtqDdOksCRnFR2CYUUwcadcqVrD3HwKtZajCKOqesa4V81JGJzA3fVvG5V99y3Sr3LdSsdNNFYLa8kkPlvlLkY9t/Gly9RHECf09DrfARKRY5D2C3nNAAAAAElFTkSuQmCC";
    var PET_B64 = {"cat_black":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAYUlEQVR4nGNggAIrK7f/DASAFZIaJlwS6ABdjoWQAlwAxUZSABMy5+jRnWCMDo5iEcewUVBQFKsNgmjijLj8du3aOTCtpWWEouHYsV1gPXCN2DSjA5gmFKdSFI9kAVJtBACwlyQOd/cxuAAAAABJRU5ErkJggg==","cat_white":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAX0lEQVR4nGNggIJPn77+ZyAAPiGpYcIlgQ7Q5VgIKcAFUGwkBTAhcwwMjMEYHRhgEcew8e7d6wzEiDHi8hvv2hNg+nOwBYoGPj5usB64Rmya0QFME4pTKYpHsgCpNgIAHGQ1GchA4IoAAAAASUVORK5CYII=","cat_orange":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAX0lEQVR4nGNggIKvs23+MxAAX5HUMOGSQAfociyEFOACKDaSApiQOVwph8EYHXBhEcewsdqaEasN1WjijLj81jr/CERDog2KBu7UI2A9KMYQChiYJhSnUhSPZAFSbQQADo0qaBr9XTsAAAAASUVORK5CYII=","capybara":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAXklEQVR4nGNgIBMwInNmZbn+x6c4bdpuuHomYjWhq4FrhIHUqbsYiBFjQheQFuZlIEaMBV2gIcKS4eKtxxhiBDWCgL6aLDZhTKcSEzAwAFOL4UeSAcgkfDYTkicaAABvXx9UrYnVoAAAAABJRU5ErkJggg==","frog":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAKCAYAAACE2W/HAAAAX0lEQVR4nGNggAKf4yn/QZgBB/BBk2eCCSIrwKaJAY3Ngst0BgIAbCMMbLaYjaFgM5LYFss5jCCMoVHUThZDoygWMRBgJNZpDEgAZCvYRpj1xGpCcSoxmrGqITUeyQYA7fcxNjOfaBYAAAAASUVORK5CYII=","ghost":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAWUlEQVR4nGNkQAJPnvz/z4AHyMgwMsLYTMRqQlcD1wgC0tIQjA6ksYijaAQBbW1XTJ0MmOKMpDgV2Z8sDFhAWVk3Cr+rqxRDDdk2MhGjGBugjkaYM3DRVAEAfy0ZljJSwCEAAAAASUVORK5CYII=","axolotl":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAKCAYAAACE2W/HAAAAbklEQVR4nGNgYGBg+D/vyH8GJADi/0fC6HIgmhFZgjHJBoWPDNDlGEEELsW4AMgQJhgDLJJoDcHoIBEhDlML1ogMqrW9sdpSjSYOsYkE5zKi2wh3LhGaUDTCgxmLATAxZFeh+BGfrQRdhM2v2MQAAz0+gDrx6XoAAAAASUVORK5CYII=","robot":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAALCAYAAABPhbxiAAAAaUlEQVR4nGNggIL5W47/ZyAA5iOpYcIlgQ7Q5VgIKcAFUDQm6MxnwAcWXElkwOpUEJC12cNAjBgTusDjIy4MxIix4HLK6mWLwXRoVCxWZzMicwgFTKKPJVw93KmkxiNGdCCbSpRrSLURAAEeMdCdzPd3AAAAAElFTkSuQmCC","dragon":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAKCAYAAACE2W/HAAAAWklEQVR4nGNgYGBgqPb9/5+BSFANVcuELkCMJhBgBJMk2Nq6mZERxUYQaGHIw6mhBU0ORWMNwySG+YcNMTTNP2wIlkMGlDm1mpJQJRuATEK2mRAfwwn4xJD5ABd8OM3sXrCnAAAAAElFTkSuQmCC"};

    function isPtr(v) { if (v === null || v === undefined) return false; if (typeof v === "number") return v !== 0; if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0"; return true; }
    function cls(n) { try { return r_class(String(n)); } catch (e) { return 0; } }
    function M(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (e) { return 0; } }
    function S(x) { try { return r_nsstr(String(x)); } catch (e) { return 0; } }
    function say(m) { try { log("[IslandPlus] " + m); } catch (e) {} }
    var _C = {}, _L = {}, _N = {}, _NF = {};
    function C(n) { var k = String(n); if (!_C[k]) _C[k] = cls(k); return _C[k]; }
    function L(x) { var k = String(x); if (!_L[k]) _L[k] = S(k); return _L[k]; }
    function cnt(a) { var c = parseInt(M(a, "count")); return isFinite(c) ? c : 0; }
    function at(a, i) { return M(a, "objectAtIndex:", i); }
    function DB(v) { var b = new ArrayBuffer(8), d = new DataView(b); d.setFloat64(0, Number(v), true); var h = ""; for (var i = 7; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function FB(v) { var b = new ArrayBuffer(4), d = new DataView(b); d.setFloat32(0, Number(v), true); var h = ""; for (var i = 3; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function hexToFloat(h) {
        var s = String(h).replace(/^0x/i, "");
        while (s.length < 8) s = "0" + s;
        var b = new ArrayBuffer(4), d = new DataView(b);
        d.setUint32(0, parseInt(s.substr(s.length - 8, 8), 16), false);
        return d.getFloat32(0, false);
    }
    function f64le(v) {
        var b = new ArrayBuffer(8), d = new DataView(b);
        d.setFloat64(0, Number(v), true);
        var h = "";
        for (var i = 0; i < 8; i++) h += ("0" + d.getUint8(i).toString(16)).slice(-2);
        return h;
    }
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
    // один NSData на всю геометрию; первый valAt фиксирует буфер (все pkD — до него)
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
    function numF(v) { var k = String(Number(v)); if (!_NF[k]) _NF[k] = M(C("NSNumber"), "numberWithFloat:", FB(v)); return _NF[k]; }
    function setK(o, k, v) { if (!isPtr(o) || !isPtr(v)) return 0; return M(o, "setValue:forKey:", v, L(k)); }
    function hexColor(hex, a) {
        var h = String(hex || "").replace("#", "");
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0;
        return M(C("UIColor"), "colorWithRed:green:blue:alpha:",
            DB(parseInt(h.substr(0, 2), 16) / 255), DB(parseInt(h.substr(2, 2), 16) / 255), DB(parseInt(h.substr(4, 2), 16) / 255), DB(a === undefined ? 1 : a));
    }
    function cgColor(hex, a) { var u = hexColor(hex, a); return isPtr(u) ? M(u, "CGColor") : 0; }
    function mkLayer(r) {
        var l = M(C("CALayer"), "layer");
        if (!isPtr(l)) return 0;
        setK(l, "frame", nvRect(r));
        return l;
    }
    function imgFromB64(b64) {
        var data = M(M(C("NSData"), "alloc"), "initWithBase64EncodedString:options:", S(b64), 0);
        if (!isPtr(data)) return 0;
        var img = M(C("UIImage"), "imageWithData:", data);
        M(data, "release");
        if (!isPtr(img)) return 0;
        return M(img, "CGImage");
    }
    function basicAnim(path, fromV, toV, duration, autorev, repeat) {
        var a = M(C("CABasicAnimation"), "animationWithKeyPath:", L(path));
        if (!isPtr(a)) return 0;
        if (isPtr(fromV)) M(a, "setFromValue:", fromV);
        if (isPtr(toV)) M(a, "setToValue:", toV);
        M(a, "setDuration:", DB(duration));
        if (autorev) M(a, "setAutoreverses:", 1);
        if (repeat) M(a, "setRepeatCount:", FB(repeat));
        return a;
    }
    function numArrF(xs) {
        var a = M(C("NSMutableArray"), "array");
        for (var i = 0; i < xs.length; i++) { var n = numF(xs[i]); if (isPtr(n)) M(a, "addObject:", n); }
        return a;
    }
    function keyAnimF(path, values, keyTimes, duration, repeat) {
        var a = M(C("CAKeyframeAnimation"), "animationWithKeyPath:", L(path));
        if (!isPtr(a)) return 0;
        M(a, "setValues:", values);
        M(a, "setKeyTimes:", keyTimes);
        M(a, "setDuration:", DB(duration));
        if (repeat) M(a, "setRepeatCount:", FB(repeat));
        return a;
    }

    say("start");
    var uiapp = M(C("UIApplication"), "sharedApplication");
    if (!isPtr(uiapp)) { say("no UIApplication"); return; }

    // контроллер SystemAperture → rv
    var arr = M(M(uiapp, "connectedScenes"), "allObjects");
    var n = cnt(arr), ctl = 0;
    for (var i = 0; i < n && i < 6; i++) {
        var sc = at(arr, i);
        if (isPtr(sc) && r_responds(sc, "systemApertureController")) {
            var c = M(sc, "systemApertureController");
            if (isPtr(c)) { ctl = c; break; }
        }
    }
    if (!isPtr(ctl)) { say("no aperture controller"); return; }
    var rv = M(M(M(ctl, "window"), "rootViewController"), "view");
    if (!isPtr(rv)) { say("no aperture root view"); return; }

    var prev = M(rv, "viewWithTag:", TAG);
    if (isPtr(prev)) { M(prev, "removeFromSuperview"); say("old removed"); }
    if (!cfg.enabled) { say("disabled"); return; }

    // обёртка капсулы: родитель _SBAdaptiveKeyLineBackdropView
    // быстрый путь по типовому дереву SystemAperture; при несовпадении — полный BFS
    var keyCls = C("_SBAdaptiveKeyLineBackdropView"), wrapper = 0;
    var pathIdx = [0, 3, 0, 2], tnode = rv;
    for (var fi = 0; fi < pathIdx.length; fi++) {
        var tsub = M(tnode, "subviews"), tcnt = cnt(tsub);
        if (pathIdx[fi] >= tcnt) { tnode = 0; break; }
        var tnext = at(tsub, pathIdx[fi]);
        if (!isPtr(tnext)) { tnode = 0; break; }
        if (fi === pathIdx.length - 1) {
            if (isPtr(keyCls) && M(tnext, "isKindOfClass:", keyCls)) wrapper = tnext;
        } else tnode = tnext;
    }
    if (!isPtr(wrapper)) {
        var q = [rv], qp = [0], qi = 0;
        while (qi < q.length && qi < 45) {
            var node = q[qi];
            if (isPtr(keyCls) && M(node, "isKindOfClass:", keyCls)) { wrapper = node; break; }
            if (qi < 14) {
                var sub = M(node, "subviews"), sc2 = cnt(sub);
                for (var k = 0; k < sc2; k++) { var sv = at(sub, k); if (isPtr(sv)) { q.push(sv); qp.push(node); } }
            }
            qi++;
        }
        if (!isPtr(wrapper)) { say("capsule wrapper not found"); return; }
        say("wrapper ok after " + qi + " nodes");
    } else say("wrapper ok (fast)");

    // ---------- заряд (до упаковки геометрии: fillW зависит от pct) ----------
    var pct = -1, state = 1, low = false, charging = false, show = false;
    var cw = Math.max(1, Math.min(5, cfg.chargeWidth));
    if (cfg.charge) {
        var dv = M(C("UIDevice"), "currentDevice");
        M(dv, "setBatteryMonitoringEnabled:", 1);
        var raw = M(dv, "batteryLevel");
        var lvl = (typeof raw === "string" && /^0x/i.test(raw)) ? hexToFloat(raw) : Number(raw);
        if (isFinite(lvl) && lvl >= 0) pct = Math.round(lvl * 100);
        var stRaw = M(dv, "batteryState");
        var stInt = false;
        try { stInt = parseInt(stRaw); } catch (e) {}
        if (isFinite(stInt)) state = stInt;
        // 1 unplugged, 2 charging, 3 full
        charging = (state === 2 || state === 3);
        try { var pi = M(C("NSProcessInfo"), "processInfo"); low = !!parseInt(M(pi, "isLowPowerModeEnabled")); } catch (e) {}
        show = pct >= 0 && !(cfg.chargeOnlyCharging && !charging) && !(cfg.chargeHideFull && pct >= 100);
        say("battery pct=" + pct + " state=" + state + " low=" + (low ? 1 : 0) + " show=" + (show ? 1 : 0));
    }

    // ---------- геометрия: все pkD строго до первого valAt ----------
    var G = {};
    var expand = Math.max(0, Math.min(10, cfg.glowExpand));
    var thick = Math.max(1, Math.min(5, cfg.rgbThickness));
    var inset = thick / 2;
    var pad = 6, usable = W - pad * 2;
    var fillW = Math.max(2, usable * Math.max(0, pct) / 100);
    var bars = Math.round(Math.max(4, Math.min(24, cfg.waveBars)));
    var wh = Math.max(2, Math.min(14, cfg.waveHeight));
    var wspd = Math.max(0.2, Math.min(3, cfg.waveSpeed));
    var bw = 1.5, gap = 4;
    var total = bars * bw + (bars - 1) * gap;
    if (total > W - 20) gap = Math.max(1, (W - 20 - bars * bw) / (bars - 1));
    total = bars * bw + (bars - 1) * gap;
    var x0 = (W - total) / 2;
    var psz = Math.max(0.5, Math.min(2, cfg.petSize));
    var pw = 26 * psz, ph = 20.4 * psz;
    var fromX = 16 + pw / 2, toX = W - 16 - pw / 2;
    var ex = [28, W - 28 - 13];
    G.full = pkRectAt(0, 0, W, H);
    G.screen = pkRectAt(152.3333, 11.3333, W, H);
    G.glow = pkRectAt(-expand, -expand, W + expand * 2, H + expand * 2);
    G.shadowOffset = pkSizeAt(0, 0);
    G.gradFrame = pkRectAt(inset, inset, W - thick, H - thick);
    G.maskFrame = pkRectAt(0, 0, W - thick, H - thick);
    G.gradStart = pkPointAt(0.5, 0.5);
    G.gradEnd = pkPointAt(0.5, 0);
    G.charge = pkRectAt(pad, H - cw - 2.5, fillW, cw);
    G.waveBars = [];
    for (var bi = 0; bi < bars; bi++) G.waveBars.push(pkRectAt(x0 + bi * (bw + gap), H - wh - 3, bw, wh));
    G.pet = pkRectAt(18, H - ph - 2, pw, ph);
    G.petPos = pkPointAt(fromX, H - ph / 2 - 2);
    G.eyes = [pkRectAt(ex[0], (H - 15) / 2, 13, 15), pkRectAt(ex[1], (H - 15) / 2, 13, 15)];
    G.pupil = pkRectAt(4, 4.5, 5, 6);
    G.weatherBox = pkRectAt(1.5, 1.5, W - 3, H - 3);
    G.emitterFrame = pkRectAt(0, 0, W - 3, H - 3);
    G.emitterPos = pkPointAt((W - 3) / 2, -4);
    G.emitterSize = pkSizeAt(W + 20, 4);

    var ov = M(M(C("UIView"), "alloc"), "init");
    if (!isPtr(ov)) { say("no overlay"); return; }
    setK(ov, "frame", nvRect(G.screen));
    M(ov, "setTag:", TAG);
    M(ov, "setUserInteractionEnabled:", 0);
    var ovl = M(ov, "layer");

    // ---------- 1. IslandSkin ----------
    if (cfg.skin) {
        var skin = mkLayer(G.full);
        if (isPtr(skin)) {
            M(skin, "setCornerRadius:", DB(RAD));
            M(skin, "setBackgroundColor:", cgColor(cfg.color, 1));
            if (cfg.texture) {
                var imgc = 0;
                var uiImgCls = C("UIImage");
                imgc = M(uiImgCls, "imageWithContentsOfFile:", S("/private/var/mobile/Media/PublicStaging/" + cfg.texture));
                if (!isPtr(imgc)) {
                    var lsc = C("LSApplicationProxy");
                    var proxy = isPtr(lsc) ? M(lsc, "applicationProxyForIdentifier:", L(BUNDLE_ID)) : 0;
                    var url = isPtr(proxy) ? M(proxy, "dataContainerURL") : 0;
                    var ppath = isPtr(url) ? M(url, "path") : 0;
                    if (isPtr(ppath)) {
                        var docs = M(ppath, "stringByAppendingPathComponent:", L("Documents"));
                        var full = M(docs, "stringByAppendingPathComponent:", S(cfg.texture));
                        imgc = M(uiImgCls, "imageWithContentsOfFile:", full);
                    }
                }
                if (isPtr(imgc)) {
                    var cg = M(imgc, "CGImage");
                    if (isPtr(cg)) {
                        M(skin, "setMasksToBounds:", 1);
                        M(skin, "setContents:", cg);
                        M(skin, "setContentsGravity:", L(cfg.textureFit ? "resizeAspectFill" : "resize"));
                        M(skin, "setBackgroundColor:", 0);
                        say("texture " + cfg.texture + " ok");
                    }
                } else say("texture not found: " + cfg.texture);
            }
            M(ovl, "addSublayer:", skin);
        }
    }

    M(rv, "addSubview:", ov);
    say("overlay inserted tag=" + TAG + " in rv");

    // покой = родная keyline-вью скрыта; активное состояние (музыка/таймер/звонок) — видна
    var ovHidden = -1;
    function syncIdle() {
        if (!isPtr(wrapper)) return;
        var hidden = parseInt(M(wrapper, "isHidden"));
        if (!isFinite(hidden)) return;
        var wantHidden = (hidden === 1) ? 0 : 1;
        if (ovHidden !== wantHidden) {
            ovHidden = wantHidden;
            M(ov, "setHidden:", wantHidden);
            say("idle=" + (wantHidden === 0 ? 1 : 0));
        }
    }
    syncIdle();
    setInterval(function () { try { syncIdle(); } catch (e) {} }, 400);

    function buildRest() {
    // ---------- 2. IslandGlow (позади кожи: вставляем atIndex 0 после) ----------
    if (cfg.glow) {
        var glowL = mkLayer(G.glow);
        if (isPtr(glowL)) {
            M(glowL, "setCornerRadius:", DB(H / 2 + expand));
            M(glowL, "setBackgroundColor:", cgColor(cfg.glowColor, 0.22));
            var gcol = cgColor(cfg.glowColor, 1);
            var inten = Math.max(0, Math.min(100, cfg.glowIntensity)) / 100;
            if (isPtr(gcol)) {
                M(glowL, "setShadowColor:", gcol);
                M(glowL, "setShadowOpacity:", FB(inten));
                M(glowL, "setShadowRadius:", DB(Math.max(0, Math.min(30, cfg.glowRadius))));
                M(glowL, "setShadowOffset:", nvSize(G.shadowOffset));
            }
            var period = Math.max(0, Math.min(10, cfg.glowPeriod));
            if (period > 0 && inten > 0) {
                var pulse = basicAnim("shadowOpacity", numF(inten * 0.45), numF(inten), period / 2, true, 1e9);
                if (isPtr(pulse)) M(glowL, "addAnimation:forKey:", pulse, L("glowBreath"));
            }
            M(ovl, "insertSublayer:atIndex:", glowL, 0);
        }
    }

    // ---------- 3. IslandRGB ----------
    if (cfg.rgb) {
        var rgbPresets = {
            rainbow:   ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#00C7BE", "#007AFF", "#5856D6", "#FF2D55"],
            cyberpunk: ["#00F0FF", "#FF0055", "#8B5CFF", "#00F0FF", "#FF00A8", "#00FFC8"],
            aurora:    ["#00FF9D", "#00D4FF", "#7B5CFF", "#00FF9D", "#39FF14", "#00B3FF"],
            lava:      ["#FF2D00", "#FF6A00", "#FFB000", "#FF2D00", "#D40000", "#FF8A00"],
            ice:       ["#E0F7FF", "#7FDBFF", "#3A9BFF", "#E0F7FF", "#9BE7FF", "#5CA8FF"],
            sakura:    ["#FFB7D5", "#FF7EB3", "#FFD6E8", "#FF86C8", "#FFFFFF", "#FFB7D5"],
            toxic:     ["#39FF14", "#B6FF00", "#00FF7F", "#AFFF00", "#39FF14", "#7CFF00"],
            sunset:    ["#FF7E5F", "#FEB47B", "#FF3B7F", "#FFB86C", "#C44DFF", "#FF5E62"]
        };
        var pal = rgbPresets[cfg.rgbPreset] || rgbPresets.rainbow;
        var grad = M(C("CAGradientLayer"), "layer");
        if (isPtr(grad)) {
            setK(grad, "frame", nvRect(G.gradFrame));
            M(grad, "setCornerRadius:", DB(RAD - inset));
            M(grad, "setType:", L("conic"));
            setK(grad, "startPoint", nvPoint(G.gradStart));
            setK(grad, "endPoint", nvPoint(G.gradEnd));
            // кольцо-маска: прозрачный фон, непрозрачный бордер
            var mask = M(C("CALayer"), "layer");
            if (isPtr(mask)) {
                setK(mask, "frame", nvRect(G.maskFrame));
                M(mask, "setCornerRadius:", DB(RAD - inset));
                M(mask, "setBorderWidth:", DB(thick));
                M(mask, "setBorderColor:", cgColor("#FFFFFF", 1));
                M(grad, "setMask:", mask);
            }
            // цикл цветов: палитра из CGColor один раз, кадры = сдвиги ссылок
            var steps = pal.length;
            var cgs = [];
            for (var ci = 0; ci < steps; ci++) {
                var gcg = cgColor(pal[ci], 1);
                if (isPtr(gcg)) cgs.push(gcg);
            }
            var frames = M(C("NSMutableArray"), "array");
            var ncol = cgs.length;
            if (ncol > 0) {
                for (var f = 0; f <= ncol; f++) {
                    var fa = M(C("NSMutableArray"), "array");
                    for (var pi2 = 0; pi2 < ncol; pi2++) M(fa, "addObject:", cgs[(pi2 + f) % ncol]);
                    M(frames, "addObject:", fa);
                }
            }
            var ca = M(C("CAKeyframeAnimation"), "animationWithKeyPath:", L("colors"));
            if (isPtr(ca)) {
                M(ca, "setValues:", frames);
                M(ca, "setDuration:", DB(Math.max(0.5, Math.min(8, cfg.rgbSpeed))));
                M(ca, "setRepeatCount:", FB(1e9));
                M(grad, "addAnimation:forKey:", ca, L("rgbCycle"));
            }
            M(ovl, "addSublayer:", grad);
        }
    }

    // ---------- 4. IslandCharge ----------
    if (cfg.charge && show) {
        var ccol = charging ? "#32D74B" : low ? "#FFD60A" : pct < 20 ? "#FF453A" : pct < 50 ? "#FF9F0A" : pct < 80 ? "#64D2FF" : "#30D158";
        var bar = mkLayer(G.charge);
        if (isPtr(bar)) {
            M(bar, "setBackgroundColor:", cgColor(ccol, 1));
            M(bar, "setCornerRadius:", DB(cw / 2));
            M(ovl, "addSublayer:", bar);
        }
    }

    // ---------- 5. IslandWave (декоративная) ----------
    if (cfg.wave) {
        var waveCg = cgColor(cfg.color, 0.85);
        if (!isPtr(waveCg)) waveCg = cgColor("#FFFFFF", 0.85);
        for (var bi2 = 0; bi2 < bars; bi2++) {
            var bv = mkLayer(G.waveBars[bi2]);
            if (!isPtr(bv)) continue;
            M(bv, "setBackgroundColor:", waveCg);
            M(bv, "setCornerRadius:", DB(bw / 2));
            var dur = (0.42 + ((bi2 * 37) % 11) * 0.045) / wspd;
            var ba = basicAnim("transform.scale.y", numF(0.25), numF(1.0), dur, true, 1e9);
            if (isPtr(ba)) {
                try { M(ba, "setTimeOffset:", DB(bi2 * 0.07 / wspd)); } catch (e) {}
                M(bv, "addAnimation:forKey:", ba, L("wavePulse"));
            }
            M(ovl, "addSublayer:", bv);
        }
    }

    // ---------- 6/7. IslandPet / IslandEyes ----------
    var drewPet = false;
    if (cfg.pet) {
        var petB64 = PET_B64[cfg.petType] || PET_B64.cat_black;
        var pcg = isPtr(petB64) ? imgFromB64(petB64) : 0;
        if (isPtr(pcg)) {
            var petL = mkLayer(G.pet);
            if (isPtr(petL)) {
                M(petL, "setContents:", pcg);
                M(petL, "setMagnificationFilter:", L("nearest"));
                var pspd = Math.max(0.2, Math.min(3, cfg.petSpeed));
                var walkDur = 6 / pspd;
                setK(petL, "position", nvPoint(G.petPos));
                var wa = basicAnim("position.x", numF(fromX), numF(toX), walkDur, true, 1e9);
                if (isPtr(wa)) M(petL, "addAnimation:forKey:", wa, L("petWalk"));
                M(ovl, "addSublayer:", petL);
                drewPet = true;
                say("pet " + cfg.petType + " size=" + psz);
            }
        } else say("pet sprite failed: " + cfg.petType);
    }
    if (cfg.eyes && !drewPet) {
        var eyeCg = cgColor("#FFFFFF", 1);
        var pupilCg = cgColor("#111116", 1);
        var blinkVals = 0, blinkTimes = 0;
        if (cfg.eyesBlink) {
            blinkVals = numArrF([1, 1, 0.1, 1, 1]);
            blinkTimes = numArrF([0, 0.42, 0.46, 0.5, 1]);
        }
        for (var ei = 0; ei < 2; ei++) {
            var eye = mkLayer(G.eyes[ei]);
            if (!isPtr(eye)) continue;
            M(eye, "setBackgroundColor:", eyeCg);
            M(eye, "setCornerRadius:", DB(6.5));
            var pupil = mkLayer(G.pupil);
            if (isPtr(pupil)) {
                M(pupil, "setBackgroundColor:", pupilCg);
                M(pupil, "setCornerRadius:", DB(2.5));
                M(eye, "addSublayer:", pupil);
            }
            if (cfg.eyesBlink) {
                var blink = keyAnimF("transform.scale.y", blinkVals, blinkTimes, 4, 1e9);
                if (isPtr(blink)) {
                    try { M(blink, "setTimeOffset:", DB(ei * 0.02)); } catch (e) {}
                    M(eye, "addAnimation:forKey:", blink, L("eyeBlink"));
                }
            }
            M(ovl, "addSublayer:", eye);
        }
        say("eyes blink=" + (cfg.eyesBlink ? 1 : 0));
    } else if (cfg.eyes && drewPet) {
        say("pet+eyes: pet wins, eyes skipped");
    }

    // ---------- 8. IslandWeather ----------
    if (cfg.weather) {
        var intenW = Math.max(0, Math.min(100, cfg.weatherIntensity));
        if (intenW > 0) {
            var wcg = imgFromB64(WEATHER_DOT_B64);
            if (isPtr(wcg)) {
                var box = mkLayer(G.weatherBox);
                if (isPtr(box)) {
                    M(box, "setCornerRadius:", DB(RAD - 1.5));
                    M(box, "setMasksToBounds:", 1);
                    var em = M(C("CAEmitterLayer"), "layer");
                    if (isPtr(em)) {
                        setK(em, "frame", nvRect(G.emitterFrame));
                        M(em, "setEmitterPosition:", nvPoint(G.emitterPos));
                        M(em, "setEmitterSize:", nvSize(G.emitterSize));
                        M(em, "setEmitterShape:", L("rectangle"));
                        M(em, "setEmitterMode:", L("surface"));
                        M(em, "setBirthRate:", FB(1));
                        var cell = M(C("CAEmitterCell"), "emitterCell");
                        if (isPtr(cell)) {
                            M(cell, "setContents:", wcg);
                            M(cell, "setBirthRate:", FB(intenW * 0.16));
                            M(cell, "setLifetime:", FB(3.5));
                            M(cell, "setVelocity:", DB(18));
                            M(cell, "setVelocityRange:", DB(6));
                            M(cell, "setEmissionLongitude:", DB(1.5708));
                            M(cell, "setEmissionRange:", DB(0.35));
                            M(cell, "setScale:", DB(0.11));
                            M(cell, "setScaleRange:", DB(0.05));
                            M(cell, "setAlphaRange:", FB(0.4));
                            M(cell, "setSpin:", DB(0.5));
                            M(cell, "setSpinRange:", DB(1.0));
                            var ca2 = M(C("NSMutableArray"), "array");
                            M(ca2, "addObject:", cell);
                            M(em, "setEmitterCells:", ca2);
                        }
                        M(box, "addSublayer:", em);
                    }
                    M(ovl, "addSublayer:", box);
                }
            } else say("weather sprite failed");
        }
    }

    M(ov, "release");
    if (isPtr(PK.data)) M(PK.data, "release");
    say("done");
    }
    setTimeout(function () { try { buildRest(); } catch (e) { say("rest ERR " + e); } }, 0);
})();
