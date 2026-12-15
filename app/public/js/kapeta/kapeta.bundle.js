"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/qrcode-generator/qrcode.js
  var require_qrcode = __commonJS({
    "node_modules/qrcode-generator/qrcode.js"(exports, module) {
      var qrcode2 = (function() {
        var qrcode3 = function(typeNumber, errorCorrectionLevel) {
          var PAD0 = 236;
          var PAD1 = 17;
          var _typeNumber = typeNumber;
          var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
          var _modules = null;
          var _moduleCount = 0;
          var _dataCache = null;
          var _dataList = [];
          var _this = {};
          var makeImpl = function(test, maskPattern) {
            _moduleCount = _typeNumber * 4 + 17;
            _modules = (function(moduleCount) {
              var modules = new Array(moduleCount);
              for (var row = 0; row < moduleCount; row += 1) {
                modules[row] = new Array(moduleCount);
                for (var col = 0; col < moduleCount; col += 1) {
                  modules[row][col] = null;
                }
              }
              return modules;
            })(_moduleCount);
            setupPositionProbePattern(0, 0);
            setupPositionProbePattern(_moduleCount - 7, 0);
            setupPositionProbePattern(0, _moduleCount - 7);
            setupPositionAdjustPattern();
            setupTimingPattern();
            setupTypeInfo(test, maskPattern);
            if (_typeNumber >= 7) {
              setupTypeNumber(test);
            }
            if (_dataCache == null) {
              _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
            }
            mapData(_dataCache, maskPattern);
          };
          var setupPositionProbePattern = function(row, col) {
            for (var r = -1; r <= 7; r += 1) {
              if (row + r <= -1 || _moduleCount <= row + r) continue;
              for (var c = -1; c <= 7; c += 1) {
                if (col + c <= -1 || _moduleCount <= col + c) continue;
                if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                  _modules[row + r][col + c] = true;
                } else {
                  _modules[row + r][col + c] = false;
                }
              }
            }
          };
          var getBestMaskPattern = function() {
            var minLostPoint = 0;
            var pattern = 0;
            for (var i2 = 0; i2 < 8; i2 += 1) {
              makeImpl(true, i2);
              var lostPoint = QRUtil.getLostPoint(_this);
              if (i2 == 0 || minLostPoint > lostPoint) {
                minLostPoint = lostPoint;
                pattern = i2;
              }
            }
            return pattern;
          };
          var setupTimingPattern = function() {
            for (var r = 8; r < _moduleCount - 8; r += 1) {
              if (_modules[r][6] != null) {
                continue;
              }
              _modules[r][6] = r % 2 == 0;
            }
            for (var c = 8; c < _moduleCount - 8; c += 1) {
              if (_modules[6][c] != null) {
                continue;
              }
              _modules[6][c] = c % 2 == 0;
            }
          };
          var setupPositionAdjustPattern = function() {
            var pos = QRUtil.getPatternPosition(_typeNumber);
            for (var i2 = 0; i2 < pos.length; i2 += 1) {
              for (var j = 0; j < pos.length; j += 1) {
                var row = pos[i2];
                var col = pos[j];
                if (_modules[row][col] != null) {
                  continue;
                }
                for (var r = -2; r <= 2; r += 1) {
                  for (var c = -2; c <= 2; c += 1) {
                    if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                      _modules[row + r][col + c] = true;
                    } else {
                      _modules[row + r][col + c] = false;
                    }
                  }
                }
              }
            }
          };
          var setupTypeNumber = function(test) {
            var bits = QRUtil.getBCHTypeNumber(_typeNumber);
            for (var i2 = 0; i2 < 18; i2 += 1) {
              var mod = !test && (bits >> i2 & 1) == 1;
              _modules[Math.floor(i2 / 3)][i2 % 3 + _moduleCount - 8 - 3] = mod;
            }
            for (var i2 = 0; i2 < 18; i2 += 1) {
              var mod = !test && (bits >> i2 & 1) == 1;
              _modules[i2 % 3 + _moduleCount - 8 - 3][Math.floor(i2 / 3)] = mod;
            }
          };
          var setupTypeInfo = function(test, maskPattern) {
            var data = _errorCorrectionLevel << 3 | maskPattern;
            var bits = QRUtil.getBCHTypeInfo(data);
            for (var i2 = 0; i2 < 15; i2 += 1) {
              var mod = !test && (bits >> i2 & 1) == 1;
              if (i2 < 6) {
                _modules[i2][8] = mod;
              } else if (i2 < 8) {
                _modules[i2 + 1][8] = mod;
              } else {
                _modules[_moduleCount - 15 + i2][8] = mod;
              }
            }
            for (var i2 = 0; i2 < 15; i2 += 1) {
              var mod = !test && (bits >> i2 & 1) == 1;
              if (i2 < 8) {
                _modules[8][_moduleCount - i2 - 1] = mod;
              } else if (i2 < 9) {
                _modules[8][15 - i2 - 1 + 1] = mod;
              } else {
                _modules[8][15 - i2 - 1] = mod;
              }
            }
            _modules[_moduleCount - 8][8] = !test;
          };
          var mapData = function(data, maskPattern) {
            var inc = -1;
            var row = _moduleCount - 1;
            var bitIndex = 7;
            var byteIndex = 0;
            var maskFunc = QRUtil.getMaskFunction(maskPattern);
            for (var col = _moduleCount - 1; col > 0; col -= 2) {
              if (col == 6) col -= 1;
              while (true) {
                for (var c = 0; c < 2; c += 1) {
                  if (_modules[row][col - c] == null) {
                    var dark = false;
                    if (byteIndex < data.length) {
                      dark = (data[byteIndex] >>> bitIndex & 1) == 1;
                    }
                    var mask = maskFunc(row, col - c);
                    if (mask) {
                      dark = !dark;
                    }
                    _modules[row][col - c] = dark;
                    bitIndex -= 1;
                    if (bitIndex == -1) {
                      byteIndex += 1;
                      bitIndex = 7;
                    }
                  }
                }
                row += inc;
                if (row < 0 || _moduleCount <= row) {
                  row -= inc;
                  inc = -inc;
                  break;
                }
              }
            }
          };
          var createBytes = function(buffer, rsBlocks) {
            var offset = 0;
            var maxDcCount = 0;
            var maxEcCount = 0;
            var dcdata = new Array(rsBlocks.length);
            var ecdata = new Array(rsBlocks.length);
            for (var r = 0; r < rsBlocks.length; r += 1) {
              var dcCount = rsBlocks[r].dataCount;
              var ecCount = rsBlocks[r].totalCount - dcCount;
              maxDcCount = Math.max(maxDcCount, dcCount);
              maxEcCount = Math.max(maxEcCount, ecCount);
              dcdata[r] = new Array(dcCount);
              for (var i2 = 0; i2 < dcdata[r].length; i2 += 1) {
                dcdata[r][i2] = 255 & buffer.getBuffer()[i2 + offset];
              }
              offset += dcCount;
              var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
              var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
              var modPoly = rawPoly.mod(rsPoly);
              ecdata[r] = new Array(rsPoly.getLength() - 1);
              for (var i2 = 0; i2 < ecdata[r].length; i2 += 1) {
                var modIndex = i2 + modPoly.getLength() - ecdata[r].length;
                ecdata[r][i2] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
              }
            }
            var totalCodeCount = 0;
            for (var i2 = 0; i2 < rsBlocks.length; i2 += 1) {
              totalCodeCount += rsBlocks[i2].totalCount;
            }
            var data = new Array(totalCodeCount);
            var index2 = 0;
            for (var i2 = 0; i2 < maxDcCount; i2 += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i2 < dcdata[r].length) {
                  data[index2] = dcdata[r][i2];
                  index2 += 1;
                }
              }
            }
            for (var i2 = 0; i2 < maxEcCount; i2 += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i2 < ecdata[r].length) {
                  data[index2] = ecdata[r][i2];
                  index2 += 1;
                }
              }
            }
            return data;
          };
          var createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
            var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
            var buffer = qrBitBuffer();
            for (var i2 = 0; i2 < dataList.length; i2 += 1) {
              var data = dataList[i2];
              buffer.put(data.getMode(), 4);
              buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
              data.write(buffer);
            }
            var totalDataCount = 0;
            for (var i2 = 0; i2 < rsBlocks.length; i2 += 1) {
              totalDataCount += rsBlocks[i2].dataCount;
            }
            if (buffer.getLengthInBits() > totalDataCount * 8) {
              throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
            }
            if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
              buffer.put(0, 4);
            }
            while (buffer.getLengthInBits() % 8 != 0) {
              buffer.putBit(false);
            }
            while (true) {
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD0, 8);
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD1, 8);
            }
            return createBytes(buffer, rsBlocks);
          };
          _this.addData = function(data, mode) {
            mode = mode || "Byte";
            var newData = null;
            switch (mode) {
              case "Numeric":
                newData = qrNumber(data);
                break;
              case "Alphanumeric":
                newData = qrAlphaNum(data);
                break;
              case "Byte":
                newData = qr8BitByte(data);
                break;
              case "Kanji":
                newData = qrKanji(data);
                break;
              default:
                throw "mode:" + mode;
            }
            _dataList.push(newData);
            _dataCache = null;
          };
          _this.isDark = function(row, col) {
            if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
              throw row + "," + col;
            }
            return _modules[row][col];
          };
          _this.getModuleCount = function() {
            return _moduleCount;
          };
          _this.make = function() {
            if (_typeNumber < 1) {
              var typeNumber2 = 1;
              for (; typeNumber2 < 40; typeNumber2++) {
                var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
                var buffer = qrBitBuffer();
                for (var i2 = 0; i2 < _dataList.length; i2++) {
                  var data = _dataList[i2];
                  buffer.put(data.getMode(), 4);
                  buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
                  data.write(buffer);
                }
                var totalDataCount = 0;
                for (var i2 = 0; i2 < rsBlocks.length; i2++) {
                  totalDataCount += rsBlocks[i2].dataCount;
                }
                if (buffer.getLengthInBits() <= totalDataCount * 8) {
                  break;
                }
              }
              _typeNumber = typeNumber2;
            }
            makeImpl(false, getBestMaskPattern());
          };
          _this.createTableTag = function(cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var qrHtml = "";
            qrHtml += '<table style="';
            qrHtml += " border-width: 0px; border-style: none;";
            qrHtml += " border-collapse: collapse;";
            qrHtml += " padding: 0px; margin: " + margin + "px;";
            qrHtml += '">';
            qrHtml += "<tbody>";
            for (var r = 0; r < _this.getModuleCount(); r += 1) {
              qrHtml += "<tr>";
              for (var c = 0; c < _this.getModuleCount(); c += 1) {
                qrHtml += '<td style="';
                qrHtml += " border-width: 0px; border-style: none;";
                qrHtml += " border-collapse: collapse;";
                qrHtml += " padding: 0px; margin: 0px;";
                qrHtml += " width: " + cellSize + "px;";
                qrHtml += " height: " + cellSize + "px;";
                qrHtml += " background-color: ";
                qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
                qrHtml += ";";
                qrHtml += '"/>';
              }
              qrHtml += "</tr>";
            }
            qrHtml += "</tbody>";
            qrHtml += "</table>";
            return qrHtml;
          };
          _this.createSvgTag = function(cellSize, margin, alt, title) {
            var opts = {};
            if (typeof arguments[0] == "object") {
              opts = arguments[0];
              cellSize = opts.cellSize;
              margin = opts.margin;
              alt = opts.alt;
              title = opts.title;
            }
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            alt = typeof alt === "string" ? { text: alt } : alt || {};
            alt.text = alt.text || null;
            alt.id = alt.text ? alt.id || "qrcode-description" : null;
            title = typeof title === "string" ? { text: title } : title || {};
            title.text = title.text || null;
            title.id = title.text ? title.id || "qrcode-title" : null;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var c, mc, r, mr, qrSvg = "", rect;
            rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
            qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
            qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
            qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
            qrSvg += ' preserveAspectRatio="xMinYMin meet"';
            qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
            qrSvg += ">";
            qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
            qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
            qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
            qrSvg += '<path d="';
            for (r = 0; r < _this.getModuleCount(); r += 1) {
              mr = r * cellSize + margin;
              for (c = 0; c < _this.getModuleCount(); c += 1) {
                if (_this.isDark(r, c)) {
                  mc = c * cellSize + margin;
                  qrSvg += "M" + mc + "," + mr + rect;
                }
              }
            }
            qrSvg += '" stroke="transparent" fill="black"/>';
            qrSvg += "</svg>";
            return qrSvg;
          };
          _this.createDataURL = function(cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            return createDataURL(size, size, function(x, y) {
              if (min <= x && x < max && min <= y && y < max) {
                var c = Math.floor((x - min) / cellSize);
                var r = Math.floor((y - min) / cellSize);
                return _this.isDark(r, c) ? 0 : 1;
              } else {
                return 1;
              }
            });
          };
          _this.createImgTag = function(cellSize, margin, alt) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var img = "";
            img += "<img";
            img += ' src="';
            img += _this.createDataURL(cellSize, margin);
            img += '"';
            img += ' width="';
            img += size;
            img += '"';
            img += ' height="';
            img += size;
            img += '"';
            if (alt) {
              img += ' alt="';
              img += escapeXml(alt);
              img += '"';
            }
            img += "/>";
            return img;
          };
          var escapeXml = function(s) {
            var escaped = "";
            for (var i2 = 0; i2 < s.length; i2 += 1) {
              var c = s.charAt(i2);
              switch (c) {
                case "<":
                  escaped += "&lt;";
                  break;
                case ">":
                  escaped += "&gt;";
                  break;
                case "&":
                  escaped += "&amp;";
                  break;
                case '"':
                  escaped += "&quot;";
                  break;
                default:
                  escaped += c;
                  break;
              }
            }
            return escaped;
          };
          var _createHalfASCII = function(margin) {
            var cellSize = 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            var y, x, r1, r2, p;
            var blocks = {
              "\u2588\u2588": "\u2588",
              "\u2588 ": "\u2580",
              " \u2588": "\u2584",
              "  ": " "
            };
            var blocksLastLineNoMargin = {
              "\u2588\u2588": "\u2580",
              "\u2588 ": "\u2580",
              " \u2588": " ",
              "  ": " "
            };
            var ascii = "";
            for (y = 0; y < size; y += 2) {
              r1 = Math.floor((y - min) / cellSize);
              r2 = Math.floor((y + 1 - min) / cellSize);
              for (x = 0; x < size; x += 1) {
                p = "\u2588";
                if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
                  p = " ";
                }
                if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
                  p += " ";
                } else {
                  p += "\u2588";
                }
                ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
              }
              ascii += "\n";
            }
            if (size % 2 && margin > 0) {
              return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
            }
            return ascii.substring(0, ascii.length - 1);
          };
          _this.createASCII = function(cellSize, margin) {
            cellSize = cellSize || 1;
            if (cellSize < 2) {
              return _createHalfASCII(margin);
            }
            cellSize -= 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            var y, x, r, p;
            var white = Array(cellSize + 1).join("\u2588\u2588");
            var black = Array(cellSize + 1).join("  ");
            var ascii = "";
            var line = "";
            for (y = 0; y < size; y += 1) {
              r = Math.floor((y - min) / cellSize);
              line = "";
              for (x = 0; x < size; x += 1) {
                p = 1;
                if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
                  p = 0;
                }
                line += p ? white : black;
              }
              for (r = 0; r < cellSize; r += 1) {
                ascii += line + "\n";
              }
            }
            return ascii.substring(0, ascii.length - 1);
          };
          _this.renderTo2dContext = function(context, cellSize) {
            cellSize = cellSize || 2;
            var length = _this.getModuleCount();
            for (var row = 0; row < length; row++) {
              for (var col = 0; col < length; col++) {
                context.fillStyle = _this.isDark(row, col) ? "black" : "white";
                context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
              }
            }
          };
          return _this;
        };
        qrcode3.stringToBytesFuncs = {
          "default": function(s) {
            var bytes = [];
            for (var i2 = 0; i2 < s.length; i2 += 1) {
              var c = s.charCodeAt(i2);
              bytes.push(c & 255);
            }
            return bytes;
          }
        };
        qrcode3.stringToBytes = qrcode3.stringToBytesFuncs["default"];
        qrcode3.createStringToBytes = function(unicodeData, numChars) {
          var unicodeMap = (function() {
            var bin = base64DecodeInputStream(unicodeData);
            var read = function() {
              var b = bin.read();
              if (b == -1) throw "eof";
              return b;
            };
            var count = 0;
            var unicodeMap2 = {};
            while (true) {
              var b0 = bin.read();
              if (b0 == -1) break;
              var b1 = read();
              var b2 = read();
              var b3 = read();
              var k = String.fromCharCode(b0 << 8 | b1);
              var v = b2 << 8 | b3;
              unicodeMap2[k] = v;
              count += 1;
            }
            if (count != numChars) {
              throw count + " != " + numChars;
            }
            return unicodeMap2;
          })();
          var unknownChar = "?".charCodeAt(0);
          return function(s) {
            var bytes = [];
            for (var i2 = 0; i2 < s.length; i2 += 1) {
              var c = s.charCodeAt(i2);
              if (c < 128) {
                bytes.push(c);
              } else {
                var b = unicodeMap[s.charAt(i2)];
                if (typeof b == "number") {
                  if ((b & 255) == b) {
                    bytes.push(b);
                  } else {
                    bytes.push(b >>> 8);
                    bytes.push(b & 255);
                  }
                } else {
                  bytes.push(unknownChar);
                }
              }
            }
            return bytes;
          };
        };
        var QRMode = {
          MODE_NUMBER: 1 << 0,
          MODE_ALPHA_NUM: 1 << 1,
          MODE_8BIT_BYTE: 1 << 2,
          MODE_KANJI: 1 << 3
        };
        var QRErrorCorrectionLevel = {
          L: 1,
          M: 0,
          Q: 3,
          H: 2
        };
        var QRMaskPattern = {
          PATTERN000: 0,
          PATTERN001: 1,
          PATTERN010: 2,
          PATTERN011: 3,
          PATTERN100: 4,
          PATTERN101: 5,
          PATTERN110: 6,
          PATTERN111: 7
        };
        var QRUtil = (function() {
          var PATTERN_POSITION_TABLE = [
            [],
            [6, 18],
            [6, 22],
            [6, 26],
            [6, 30],
            [6, 34],
            [6, 22, 38],
            [6, 24, 42],
            [6, 26, 46],
            [6, 28, 50],
            [6, 30, 54],
            [6, 32, 58],
            [6, 34, 62],
            [6, 26, 46, 66],
            [6, 26, 48, 70],
            [6, 26, 50, 74],
            [6, 30, 54, 78],
            [6, 30, 56, 82],
            [6, 30, 58, 86],
            [6, 34, 62, 90],
            [6, 28, 50, 72, 94],
            [6, 26, 50, 74, 98],
            [6, 30, 54, 78, 102],
            [6, 28, 54, 80, 106],
            [6, 32, 58, 84, 110],
            [6, 30, 58, 86, 114],
            [6, 34, 62, 90, 118],
            [6, 26, 50, 74, 98, 122],
            [6, 30, 54, 78, 102, 126],
            [6, 26, 52, 78, 104, 130],
            [6, 30, 56, 82, 108, 134],
            [6, 34, 60, 86, 112, 138],
            [6, 30, 58, 86, 114, 142],
            [6, 34, 62, 90, 118, 146],
            [6, 30, 54, 78, 102, 126, 150],
            [6, 24, 50, 76, 102, 128, 154],
            [6, 28, 54, 80, 106, 132, 158],
            [6, 32, 58, 84, 110, 136, 162],
            [6, 26, 54, 82, 110, 138, 166],
            [6, 30, 58, 86, 114, 142, 170]
          ];
          var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
          var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
          var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
          var _this = {};
          var getBCHDigit = function(data) {
            var digit = 0;
            while (data != 0) {
              digit += 1;
              data >>>= 1;
            }
            return digit;
          };
          _this.getBCHTypeInfo = function(data) {
            var d = data << 10;
            while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
              d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
            }
            return (data << 10 | d) ^ G15_MASK;
          };
          _this.getBCHTypeNumber = function(data) {
            var d = data << 12;
            while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
              d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
            }
            return data << 12 | d;
          };
          _this.getPatternPosition = function(typeNumber) {
            return PATTERN_POSITION_TABLE[typeNumber - 1];
          };
          _this.getMaskFunction = function(maskPattern) {
            switch (maskPattern) {
              case QRMaskPattern.PATTERN000:
                return function(i2, j) {
                  return (i2 + j) % 2 == 0;
                };
              case QRMaskPattern.PATTERN001:
                return function(i2, j) {
                  return i2 % 2 == 0;
                };
              case QRMaskPattern.PATTERN010:
                return function(i2, j) {
                  return j % 3 == 0;
                };
              case QRMaskPattern.PATTERN011:
                return function(i2, j) {
                  return (i2 + j) % 3 == 0;
                };
              case QRMaskPattern.PATTERN100:
                return function(i2, j) {
                  return (Math.floor(i2 / 2) + Math.floor(j / 3)) % 2 == 0;
                };
              case QRMaskPattern.PATTERN101:
                return function(i2, j) {
                  return i2 * j % 2 + i2 * j % 3 == 0;
                };
              case QRMaskPattern.PATTERN110:
                return function(i2, j) {
                  return (i2 * j % 2 + i2 * j % 3) % 2 == 0;
                };
              case QRMaskPattern.PATTERN111:
                return function(i2, j) {
                  return (i2 * j % 3 + (i2 + j) % 2) % 2 == 0;
                };
              default:
                throw "bad maskPattern:" + maskPattern;
            }
          };
          _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
            var a = qrPolynomial([1], 0);
            for (var i2 = 0; i2 < errorCorrectLength; i2 += 1) {
              a = a.multiply(qrPolynomial([1, QRMath.gexp(i2)], 0));
            }
            return a;
          };
          _this.getLengthInBits = function(mode, type) {
            if (1 <= type && type < 10) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 10;
                case QRMode.MODE_ALPHA_NUM:
                  return 9;
                case QRMode.MODE_8BIT_BYTE:
                  return 8;
                case QRMode.MODE_KANJI:
                  return 8;
                default:
                  throw "mode:" + mode;
              }
            } else if (type < 27) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 12;
                case QRMode.MODE_ALPHA_NUM:
                  return 11;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 10;
                default:
                  throw "mode:" + mode;
              }
            } else if (type < 41) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 14;
                case QRMode.MODE_ALPHA_NUM:
                  return 13;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 12;
                default:
                  throw "mode:" + mode;
              }
            } else {
              throw "type:" + type;
            }
          };
          _this.getLostPoint = function(qrcode4) {
            var moduleCount = qrcode4.getModuleCount();
            var lostPoint = 0;
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount; col += 1) {
                var sameCount = 0;
                var dark = qrcode4.isDark(row, col);
                for (var r = -1; r <= 1; r += 1) {
                  if (row + r < 0 || moduleCount <= row + r) {
                    continue;
                  }
                  for (var c = -1; c <= 1; c += 1) {
                    if (col + c < 0 || moduleCount <= col + c) {
                      continue;
                    }
                    if (r == 0 && c == 0) {
                      continue;
                    }
                    if (dark == qrcode4.isDark(row + r, col + c)) {
                      sameCount += 1;
                    }
                  }
                }
                if (sameCount > 5) {
                  lostPoint += 3 + sameCount - 5;
                }
              }
            }
            ;
            for (var row = 0; row < moduleCount - 1; row += 1) {
              for (var col = 0; col < moduleCount - 1; col += 1) {
                var count = 0;
                if (qrcode4.isDark(row, col)) count += 1;
                if (qrcode4.isDark(row + 1, col)) count += 1;
                if (qrcode4.isDark(row, col + 1)) count += 1;
                if (qrcode4.isDark(row + 1, col + 1)) count += 1;
                if (count == 0 || count == 4) {
                  lostPoint += 3;
                }
              }
            }
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount - 6; col += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row, col + 1) && qrcode4.isDark(row, col + 2) && qrcode4.isDark(row, col + 3) && qrcode4.isDark(row, col + 4) && !qrcode4.isDark(row, col + 5) && qrcode4.isDark(row, col + 6)) {
                  lostPoint += 40;
                }
              }
            }
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount - 6; row += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row + 1, col) && qrcode4.isDark(row + 2, col) && qrcode4.isDark(row + 3, col) && qrcode4.isDark(row + 4, col) && !qrcode4.isDark(row + 5, col) && qrcode4.isDark(row + 6, col)) {
                  lostPoint += 40;
                }
              }
            }
            var darkCount = 0;
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount; row += 1) {
                if (qrcode4.isDark(row, col)) {
                  darkCount += 1;
                }
              }
            }
            var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
            lostPoint += ratio * 10;
            return lostPoint;
          };
          return _this;
        })();
        var QRMath = (function() {
          var EXP_TABLE = new Array(256);
          var LOG_TABLE = new Array(256);
          for (var i2 = 0; i2 < 8; i2 += 1) {
            EXP_TABLE[i2] = 1 << i2;
          }
          for (var i2 = 8; i2 < 256; i2 += 1) {
            EXP_TABLE[i2] = EXP_TABLE[i2 - 4] ^ EXP_TABLE[i2 - 5] ^ EXP_TABLE[i2 - 6] ^ EXP_TABLE[i2 - 8];
          }
          for (var i2 = 0; i2 < 255; i2 += 1) {
            LOG_TABLE[EXP_TABLE[i2]] = i2;
          }
          var _this = {};
          _this.glog = function(n) {
            if (n < 1) {
              throw "glog(" + n + ")";
            }
            return LOG_TABLE[n];
          };
          _this.gexp = function(n) {
            while (n < 0) {
              n += 255;
            }
            while (n >= 256) {
              n -= 255;
            }
            return EXP_TABLE[n];
          };
          return _this;
        })();
        function qrPolynomial(num, shift) {
          if (typeof num.length == "undefined") {
            throw num.length + "/" + shift;
          }
          var _num = (function() {
            var offset = 0;
            while (offset < num.length && num[offset] == 0) {
              offset += 1;
            }
            var _num2 = new Array(num.length - offset + shift);
            for (var i2 = 0; i2 < num.length - offset; i2 += 1) {
              _num2[i2] = num[i2 + offset];
            }
            return _num2;
          })();
          var _this = {};
          _this.getAt = function(index2) {
            return _num[index2];
          };
          _this.getLength = function() {
            return _num.length;
          };
          _this.multiply = function(e) {
            var num2 = new Array(_this.getLength() + e.getLength() - 1);
            for (var i2 = 0; i2 < _this.getLength(); i2 += 1) {
              for (var j = 0; j < e.getLength(); j += 1) {
                num2[i2 + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i2)) + QRMath.glog(e.getAt(j)));
              }
            }
            return qrPolynomial(num2, 0);
          };
          _this.mod = function(e) {
            if (_this.getLength() - e.getLength() < 0) {
              return _this;
            }
            var ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
            var num2 = new Array(_this.getLength());
            for (var i2 = 0; i2 < _this.getLength(); i2 += 1) {
              num2[i2] = _this.getAt(i2);
            }
            for (var i2 = 0; i2 < e.getLength(); i2 += 1) {
              num2[i2] ^= QRMath.gexp(QRMath.glog(e.getAt(i2)) + ratio);
            }
            return qrPolynomial(num2, 0).mod(e);
          };
          return _this;
        }
        ;
        var QRRSBlock = (function() {
          var RS_BLOCK_TABLE = [
            // L
            // M
            // Q
            // H
            // 1
            [1, 26, 19],
            [1, 26, 16],
            [1, 26, 13],
            [1, 26, 9],
            // 2
            [1, 44, 34],
            [1, 44, 28],
            [1, 44, 22],
            [1, 44, 16],
            // 3
            [1, 70, 55],
            [1, 70, 44],
            [2, 35, 17],
            [2, 35, 13],
            // 4
            [1, 100, 80],
            [2, 50, 32],
            [2, 50, 24],
            [4, 25, 9],
            // 5
            [1, 134, 108],
            [2, 67, 43],
            [2, 33, 15, 2, 34, 16],
            [2, 33, 11, 2, 34, 12],
            // 6
            [2, 86, 68],
            [4, 43, 27],
            [4, 43, 19],
            [4, 43, 15],
            // 7
            [2, 98, 78],
            [4, 49, 31],
            [2, 32, 14, 4, 33, 15],
            [4, 39, 13, 1, 40, 14],
            // 8
            [2, 121, 97],
            [2, 60, 38, 2, 61, 39],
            [4, 40, 18, 2, 41, 19],
            [4, 40, 14, 2, 41, 15],
            // 9
            [2, 146, 116],
            [3, 58, 36, 2, 59, 37],
            [4, 36, 16, 4, 37, 17],
            [4, 36, 12, 4, 37, 13],
            // 10
            [2, 86, 68, 2, 87, 69],
            [4, 69, 43, 1, 70, 44],
            [6, 43, 19, 2, 44, 20],
            [6, 43, 15, 2, 44, 16],
            // 11
            [4, 101, 81],
            [1, 80, 50, 4, 81, 51],
            [4, 50, 22, 4, 51, 23],
            [3, 36, 12, 8, 37, 13],
            // 12
            [2, 116, 92, 2, 117, 93],
            [6, 58, 36, 2, 59, 37],
            [4, 46, 20, 6, 47, 21],
            [7, 42, 14, 4, 43, 15],
            // 13
            [4, 133, 107],
            [8, 59, 37, 1, 60, 38],
            [8, 44, 20, 4, 45, 21],
            [12, 33, 11, 4, 34, 12],
            // 14
            [3, 145, 115, 1, 146, 116],
            [4, 64, 40, 5, 65, 41],
            [11, 36, 16, 5, 37, 17],
            [11, 36, 12, 5, 37, 13],
            // 15
            [5, 109, 87, 1, 110, 88],
            [5, 65, 41, 5, 66, 42],
            [5, 54, 24, 7, 55, 25],
            [11, 36, 12, 7, 37, 13],
            // 16
            [5, 122, 98, 1, 123, 99],
            [7, 73, 45, 3, 74, 46],
            [15, 43, 19, 2, 44, 20],
            [3, 45, 15, 13, 46, 16],
            // 17
            [1, 135, 107, 5, 136, 108],
            [10, 74, 46, 1, 75, 47],
            [1, 50, 22, 15, 51, 23],
            [2, 42, 14, 17, 43, 15],
            // 18
            [5, 150, 120, 1, 151, 121],
            [9, 69, 43, 4, 70, 44],
            [17, 50, 22, 1, 51, 23],
            [2, 42, 14, 19, 43, 15],
            // 19
            [3, 141, 113, 4, 142, 114],
            [3, 70, 44, 11, 71, 45],
            [17, 47, 21, 4, 48, 22],
            [9, 39, 13, 16, 40, 14],
            // 20
            [3, 135, 107, 5, 136, 108],
            [3, 67, 41, 13, 68, 42],
            [15, 54, 24, 5, 55, 25],
            [15, 43, 15, 10, 44, 16],
            // 21
            [4, 144, 116, 4, 145, 117],
            [17, 68, 42],
            [17, 50, 22, 6, 51, 23],
            [19, 46, 16, 6, 47, 17],
            // 22
            [2, 139, 111, 7, 140, 112],
            [17, 74, 46],
            [7, 54, 24, 16, 55, 25],
            [34, 37, 13],
            // 23
            [4, 151, 121, 5, 152, 122],
            [4, 75, 47, 14, 76, 48],
            [11, 54, 24, 14, 55, 25],
            [16, 45, 15, 14, 46, 16],
            // 24
            [6, 147, 117, 4, 148, 118],
            [6, 73, 45, 14, 74, 46],
            [11, 54, 24, 16, 55, 25],
            [30, 46, 16, 2, 47, 17],
            // 25
            [8, 132, 106, 4, 133, 107],
            [8, 75, 47, 13, 76, 48],
            [7, 54, 24, 22, 55, 25],
            [22, 45, 15, 13, 46, 16],
            // 26
            [10, 142, 114, 2, 143, 115],
            [19, 74, 46, 4, 75, 47],
            [28, 50, 22, 6, 51, 23],
            [33, 46, 16, 4, 47, 17],
            // 27
            [8, 152, 122, 4, 153, 123],
            [22, 73, 45, 3, 74, 46],
            [8, 53, 23, 26, 54, 24],
            [12, 45, 15, 28, 46, 16],
            // 28
            [3, 147, 117, 10, 148, 118],
            [3, 73, 45, 23, 74, 46],
            [4, 54, 24, 31, 55, 25],
            [11, 45, 15, 31, 46, 16],
            // 29
            [7, 146, 116, 7, 147, 117],
            [21, 73, 45, 7, 74, 46],
            [1, 53, 23, 37, 54, 24],
            [19, 45, 15, 26, 46, 16],
            // 30
            [5, 145, 115, 10, 146, 116],
            [19, 75, 47, 10, 76, 48],
            [15, 54, 24, 25, 55, 25],
            [23, 45, 15, 25, 46, 16],
            // 31
            [13, 145, 115, 3, 146, 116],
            [2, 74, 46, 29, 75, 47],
            [42, 54, 24, 1, 55, 25],
            [23, 45, 15, 28, 46, 16],
            // 32
            [17, 145, 115],
            [10, 74, 46, 23, 75, 47],
            [10, 54, 24, 35, 55, 25],
            [19, 45, 15, 35, 46, 16],
            // 33
            [17, 145, 115, 1, 146, 116],
            [14, 74, 46, 21, 75, 47],
            [29, 54, 24, 19, 55, 25],
            [11, 45, 15, 46, 46, 16],
            // 34
            [13, 145, 115, 6, 146, 116],
            [14, 74, 46, 23, 75, 47],
            [44, 54, 24, 7, 55, 25],
            [59, 46, 16, 1, 47, 17],
            // 35
            [12, 151, 121, 7, 152, 122],
            [12, 75, 47, 26, 76, 48],
            [39, 54, 24, 14, 55, 25],
            [22, 45, 15, 41, 46, 16],
            // 36
            [6, 151, 121, 14, 152, 122],
            [6, 75, 47, 34, 76, 48],
            [46, 54, 24, 10, 55, 25],
            [2, 45, 15, 64, 46, 16],
            // 37
            [17, 152, 122, 4, 153, 123],
            [29, 74, 46, 14, 75, 47],
            [49, 54, 24, 10, 55, 25],
            [24, 45, 15, 46, 46, 16],
            // 38
            [4, 152, 122, 18, 153, 123],
            [13, 74, 46, 32, 75, 47],
            [48, 54, 24, 14, 55, 25],
            [42, 45, 15, 32, 46, 16],
            // 39
            [20, 147, 117, 4, 148, 118],
            [40, 75, 47, 7, 76, 48],
            [43, 54, 24, 22, 55, 25],
            [10, 45, 15, 67, 46, 16],
            // 40
            [19, 148, 118, 6, 149, 119],
            [18, 75, 47, 31, 76, 48],
            [34, 54, 24, 34, 55, 25],
            [20, 45, 15, 61, 46, 16]
          ];
          var qrRSBlock = function(totalCount, dataCount) {
            var _this2 = {};
            _this2.totalCount = totalCount;
            _this2.dataCount = dataCount;
            return _this2;
          };
          var _this = {};
          var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
            switch (errorCorrectionLevel) {
              case QRErrorCorrectionLevel.L:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
              case QRErrorCorrectionLevel.M:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
              case QRErrorCorrectionLevel.Q:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
              case QRErrorCorrectionLevel.H:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
              default:
                return void 0;
            }
          };
          _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
            var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
            if (typeof rsBlock == "undefined") {
              throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
            }
            var length = rsBlock.length / 3;
            var list2 = [];
            for (var i2 = 0; i2 < length; i2 += 1) {
              var count = rsBlock[i2 * 3 + 0];
              var totalCount = rsBlock[i2 * 3 + 1];
              var dataCount = rsBlock[i2 * 3 + 2];
              for (var j = 0; j < count; j += 1) {
                list2.push(qrRSBlock(totalCount, dataCount));
              }
            }
            return list2;
          };
          return _this;
        })();
        var qrBitBuffer = function() {
          var _buffer = [];
          var _length = 0;
          var _this = {};
          _this.getBuffer = function() {
            return _buffer;
          };
          _this.getAt = function(index2) {
            var bufIndex = Math.floor(index2 / 8);
            return (_buffer[bufIndex] >>> 7 - index2 % 8 & 1) == 1;
          };
          _this.put = function(num, length) {
            for (var i2 = 0; i2 < length; i2 += 1) {
              _this.putBit((num >>> length - i2 - 1 & 1) == 1);
            }
          };
          _this.getLengthInBits = function() {
            return _length;
          };
          _this.putBit = function(bit) {
            var bufIndex = Math.floor(_length / 8);
            if (_buffer.length <= bufIndex) {
              _buffer.push(0);
            }
            if (bit) {
              _buffer[bufIndex] |= 128 >>> _length % 8;
            }
            _length += 1;
          };
          return _this;
        };
        var qrNumber = function(data) {
          var _mode = QRMode.MODE_NUMBER;
          var _data = data;
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _data.length;
          };
          _this.write = function(buffer) {
            var data2 = _data;
            var i2 = 0;
            while (i2 + 2 < data2.length) {
              buffer.put(strToNum(data2.substring(i2, i2 + 3)), 10);
              i2 += 3;
            }
            if (i2 < data2.length) {
              if (data2.length - i2 == 1) {
                buffer.put(strToNum(data2.substring(i2, i2 + 1)), 4);
              } else if (data2.length - i2 == 2) {
                buffer.put(strToNum(data2.substring(i2, i2 + 2)), 7);
              }
            }
          };
          var strToNum = function(s) {
            var num = 0;
            for (var i2 = 0; i2 < s.length; i2 += 1) {
              num = num * 10 + chatToNum(s.charAt(i2));
            }
            return num;
          };
          var chatToNum = function(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            }
            throw "illegal char :" + c;
          };
          return _this;
        };
        var qrAlphaNum = function(data) {
          var _mode = QRMode.MODE_ALPHA_NUM;
          var _data = data;
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _data.length;
          };
          _this.write = function(buffer) {
            var s = _data;
            var i2 = 0;
            while (i2 + 1 < s.length) {
              buffer.put(
                getCode(s.charAt(i2)) * 45 + getCode(s.charAt(i2 + 1)),
                11
              );
              i2 += 2;
            }
            if (i2 < s.length) {
              buffer.put(getCode(s.charAt(i2)), 6);
            }
          };
          var getCode = function(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            } else if ("A" <= c && c <= "Z") {
              return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
            } else {
              switch (c) {
                case " ":
                  return 36;
                case "$":
                  return 37;
                case "%":
                  return 38;
                case "*":
                  return 39;
                case "+":
                  return 40;
                case "-":
                  return 41;
                case ".":
                  return 42;
                case "/":
                  return 43;
                case ":":
                  return 44;
                default:
                  throw "illegal char :" + c;
              }
            }
          };
          return _this;
        };
        var qr8BitByte = function(data) {
          var _mode = QRMode.MODE_8BIT_BYTE;
          var _data = data;
          var _bytes = qrcode3.stringToBytes(data);
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _bytes.length;
          };
          _this.write = function(buffer) {
            for (var i2 = 0; i2 < _bytes.length; i2 += 1) {
              buffer.put(_bytes[i2], 8);
            }
          };
          return _this;
        };
        var qrKanji = function(data) {
          var _mode = QRMode.MODE_KANJI;
          var _data = data;
          var stringToBytes = qrcode3.stringToBytesFuncs["SJIS"];
          if (!stringToBytes) {
            throw "sjis not supported.";
          }
          !(function(c, code) {
            var test = stringToBytes(c);
            if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
              throw "sjis not supported.";
            }
          })("\u53CB", 38726);
          var _bytes = stringToBytes(data);
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return ~~(_bytes.length / 2);
          };
          _this.write = function(buffer) {
            var data2 = _bytes;
            var i2 = 0;
            while (i2 + 1 < data2.length) {
              var c = (255 & data2[i2]) << 8 | 255 & data2[i2 + 1];
              if (33088 <= c && c <= 40956) {
                c -= 33088;
              } else if (57408 <= c && c <= 60351) {
                c -= 49472;
              } else {
                throw "illegal char at " + (i2 + 1) + "/" + c;
              }
              c = (c >>> 8 & 255) * 192 + (c & 255);
              buffer.put(c, 13);
              i2 += 2;
            }
            if (i2 < data2.length) {
              throw "illegal char at " + (i2 + 1);
            }
          };
          return _this;
        };
        var byteArrayOutputStream = function() {
          var _bytes = [];
          var _this = {};
          _this.writeByte = function(b) {
            _bytes.push(b & 255);
          };
          _this.writeShort = function(i2) {
            _this.writeByte(i2);
            _this.writeByte(i2 >>> 8);
          };
          _this.writeBytes = function(b, off, len) {
            off = off || 0;
            len = len || b.length;
            for (var i2 = 0; i2 < len; i2 += 1) {
              _this.writeByte(b[i2 + off]);
            }
          };
          _this.writeString = function(s) {
            for (var i2 = 0; i2 < s.length; i2 += 1) {
              _this.writeByte(s.charCodeAt(i2));
            }
          };
          _this.toByteArray = function() {
            return _bytes;
          };
          _this.toString = function() {
            var s = "";
            s += "[";
            for (var i2 = 0; i2 < _bytes.length; i2 += 1) {
              if (i2 > 0) {
                s += ",";
              }
              s += _bytes[i2];
            }
            s += "]";
            return s;
          };
          return _this;
        };
        var base64EncodeOutputStream = function() {
          var _buffer = 0;
          var _buflen = 0;
          var _length = 0;
          var _base64 = "";
          var _this = {};
          var writeEncoded = function(b) {
            _base64 += String.fromCharCode(encode(b & 63));
          };
          var encode = function(n) {
            if (n < 0) {
            } else if (n < 26) {
              return 65 + n;
            } else if (n < 52) {
              return 97 + (n - 26);
            } else if (n < 62) {
              return 48 + (n - 52);
            } else if (n == 62) {
              return 43;
            } else if (n == 63) {
              return 47;
            }
            throw "n:" + n;
          };
          _this.writeByte = function(n) {
            _buffer = _buffer << 8 | n & 255;
            _buflen += 8;
            _length += 1;
            while (_buflen >= 6) {
              writeEncoded(_buffer >>> _buflen - 6);
              _buflen -= 6;
            }
          };
          _this.flush = function() {
            if (_buflen > 0) {
              writeEncoded(_buffer << 6 - _buflen);
              _buffer = 0;
              _buflen = 0;
            }
            if (_length % 3 != 0) {
              var padlen = 3 - _length % 3;
              for (var i2 = 0; i2 < padlen; i2 += 1) {
                _base64 += "=";
              }
            }
          };
          _this.toString = function() {
            return _base64;
          };
          return _this;
        };
        var base64DecodeInputStream = function(str) {
          var _str = str;
          var _pos = 0;
          var _buffer = 0;
          var _buflen = 0;
          var _this = {};
          _this.read = function() {
            while (_buflen < 8) {
              if (_pos >= _str.length) {
                if (_buflen == 0) {
                  return -1;
                }
                throw "unexpected end of file./" + _buflen;
              }
              var c = _str.charAt(_pos);
              _pos += 1;
              if (c == "=") {
                _buflen = 0;
                return -1;
              } else if (c.match(/^\s$/)) {
                continue;
              }
              _buffer = _buffer << 6 | decode(c.charCodeAt(0));
              _buflen += 6;
            }
            var n = _buffer >>> _buflen - 8 & 255;
            _buflen -= 8;
            return n;
          };
          var decode = function(c) {
            if (65 <= c && c <= 90) {
              return c - 65;
            } else if (97 <= c && c <= 122) {
              return c - 97 + 26;
            } else if (48 <= c && c <= 57) {
              return c - 48 + 52;
            } else if (c == 43) {
              return 62;
            } else if (c == 47) {
              return 63;
            } else {
              throw "c:" + c;
            }
          };
          return _this;
        };
        var gifImage = function(width, height) {
          var _width = width;
          var _height = height;
          var _data = new Array(width * height);
          var _this = {};
          _this.setPixel = function(x, y, pixel) {
            _data[y * _width + x] = pixel;
          };
          _this.write = function(out) {
            out.writeString("GIF87a");
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(128);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(255);
            out.writeByte(255);
            out.writeByte(255);
            out.writeString(",");
            out.writeShort(0);
            out.writeShort(0);
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(0);
            var lzwMinCodeSize = 2;
            var raster = getLZWRaster(lzwMinCodeSize);
            out.writeByte(lzwMinCodeSize);
            var offset = 0;
            while (raster.length - offset > 255) {
              out.writeByte(255);
              out.writeBytes(raster, offset, 255);
              offset += 255;
            }
            out.writeByte(raster.length - offset);
            out.writeBytes(raster, offset, raster.length - offset);
            out.writeByte(0);
            out.writeString(";");
          };
          var bitOutputStream = function(out) {
            var _out = out;
            var _bitLength = 0;
            var _bitBuffer = 0;
            var _this2 = {};
            _this2.write = function(data, length) {
              if (data >>> length != 0) {
                throw "length over";
              }
              while (_bitLength + length >= 8) {
                _out.writeByte(255 & (data << _bitLength | _bitBuffer));
                length -= 8 - _bitLength;
                data >>>= 8 - _bitLength;
                _bitBuffer = 0;
                _bitLength = 0;
              }
              _bitBuffer = data << _bitLength | _bitBuffer;
              _bitLength = _bitLength + length;
            };
            _this2.flush = function() {
              if (_bitLength > 0) {
                _out.writeByte(_bitBuffer);
              }
            };
            return _this2;
          };
          var getLZWRaster = function(lzwMinCodeSize) {
            var clearCode = 1 << lzwMinCodeSize;
            var endCode = (1 << lzwMinCodeSize) + 1;
            var bitLength = lzwMinCodeSize + 1;
            var table = lzwTable();
            for (var i2 = 0; i2 < clearCode; i2 += 1) {
              table.add(String.fromCharCode(i2));
            }
            table.add(String.fromCharCode(clearCode));
            table.add(String.fromCharCode(endCode));
            var byteOut = byteArrayOutputStream();
            var bitOut = bitOutputStream(byteOut);
            bitOut.write(clearCode, bitLength);
            var dataIndex = 0;
            var s = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;
            while (dataIndex < _data.length) {
              var c = String.fromCharCode(_data[dataIndex]);
              dataIndex += 1;
              if (table.contains(s + c)) {
                s = s + c;
              } else {
                bitOut.write(table.indexOf(s), bitLength);
                if (table.size() < 4095) {
                  if (table.size() == 1 << bitLength) {
                    bitLength += 1;
                  }
                  table.add(s + c);
                }
                s = c;
              }
            }
            bitOut.write(table.indexOf(s), bitLength);
            bitOut.write(endCode, bitLength);
            bitOut.flush();
            return byteOut.toByteArray();
          };
          var lzwTable = function() {
            var _map = {};
            var _size = 0;
            var _this2 = {};
            _this2.add = function(key) {
              if (_this2.contains(key)) {
                throw "dup key:" + key;
              }
              _map[key] = _size;
              _size += 1;
            };
            _this2.size = function() {
              return _size;
            };
            _this2.indexOf = function(key) {
              return _map[key];
            };
            _this2.contains = function(key) {
              return typeof _map[key] != "undefined";
            };
            return _this2;
          };
          return _this;
        };
        var createDataURL = function(width, height, getPixel) {
          var gif = gifImage(width, height);
          for (var y = 0; y < height; y += 1) {
            for (var x = 0; x < width; x += 1) {
              gif.setPixel(x, y, getPixel(x, y));
            }
          }
          var b = byteArrayOutputStream();
          gif.write(b);
          var base64 = base64EncodeOutputStream();
          var bytes = b.toByteArray();
          for (var i2 = 0; i2 < bytes.length; i2 += 1) {
            base64.writeByte(bytes[i2]);
          }
          base64.flush();
          return "data:image/gif;base64," + base64;
        };
        return qrcode3;
      })();
      !(function() {
        qrcode2.stringToBytesFuncs["UTF-8"] = function(s) {
          function toUTF8Array(str) {
            var utf8 = [];
            for (var i2 = 0; i2 < str.length; i2++) {
              var charcode = str.charCodeAt(i2);
              if (charcode < 128) utf8.push(charcode);
              else if (charcode < 2048) {
                utf8.push(
                  192 | charcode >> 6,
                  128 | charcode & 63
                );
              } else if (charcode < 55296 || charcode >= 57344) {
                utf8.push(
                  224 | charcode >> 12,
                  128 | charcode >> 6 & 63,
                  128 | charcode & 63
                );
              } else {
                i2++;
                charcode = 65536 + ((charcode & 1023) << 10 | str.charCodeAt(i2) & 1023);
                utf8.push(
                  240 | charcode >> 18,
                  128 | charcode >> 12 & 63,
                  128 | charcode >> 6 & 63,
                  128 | charcode & 63
                );
              }
            }
            return utf8;
          }
          return toUTF8Array(s);
        };
      })();
      (function(factory) {
        if (typeof define === "function" && define.amd) {
          define([], factory);
        } else if (typeof exports === "object") {
          module.exports = factory();
        }
      })(function() {
        return qrcode2;
      });
    }
  });

  // node_modules/@kurkle/color/dist/color.esm.js
  function round(value) {
    return value + 0.5 | 0;
  }
  function p2b(percent) {
    return lim(round(percent * 255 / 100), 0, 255);
  }
  function n2b(ratio) {
    return lim(round(ratio * 255), 0, 255);
  }
  function b2n(byte) {
    return lim(round(byte / 2.55) / 100, 0, 1);
  }
  function n2p(ratio) {
    return lim(round(ratio * 100), 0, 100);
  }
  function parseAlpha(value, percent) {
    if (value === void 0) {
      return 255;
    }
    const v = value === "none" ? 0 : +value;
    return percent ? p2b(v) : n2b(v);
  }
  function hexParse(str) {
    if (str[0] !== "#") {
      return;
    }
    const len = str.length;
    if (len === 4 || len === 5) {
      return {
        a: len === 5 ? map2[str[4]] << 4 | map2[str[4]] : 255,
        b: map2[str[3]] << 4 | map2[str[3]],
        g: map2[str[2]] << 4 | map2[str[2]],
        r: map2[str[1]] << 4 | map2[str[1]]
      };
    }
    if (len === 7 || len === 9) {
      return {
        a: len === 9 ? map2[str[7]] << 4 | map2[str[8]] : 255,
        b: map2[str[5]] << 4 | map2[str[6]],
        g: map2[str[3]] << 4 | map2[str[4]],
        r: map2[str[1]] << 4 | map2[str[2]]
      };
    }
  }
  function hexString(color2) {
    const f = color2 && isShort(color2) ? h1 : h2;
    return color2 ? `#${f(color2.r)}${f(color2.g)}${f(color2.b)}${alpha(color2.a, f)}` : void 0;
  }
  function hsl2rgbn(h, s, l) {
    const a = s * Math.min(l, 1 - l);
    const f = (n, k = (n + h / 30) % 12) => l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return [f(0), f(8), f(4)];
  }
  function hsv2rgbn(h, s, v) {
    const f = (n, k = (n + h / 60) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
    return [f(5), f(3), f(1)];
  }
  function hwb2rgbn(h, w, b) {
    const rgb = hsl2rgbn(h, 1, 0.5);
    let i2;
    if (w + b > 1) {
      i2 = 1 / (w + b);
      w *= i2;
      b *= i2;
    }
    for (i2 = 0; i2 < 3; i2++) {
      rgb[i2] *= 1 - w - b;
      rgb[i2] += w;
    }
    return rgb;
  }
  function hueValue(r, g, b, d, max) {
    if (r === max) {
      return (g - b) / d + (g < b ? 6 : 0);
    }
    if (g === max) {
      return (b - r) / d + 2;
    }
    return (r - g) / d + 4;
  }
  function rgb2hsl(color2) {
    const range = 255;
    const r = color2.r / range;
    const g = color2.g / range;
    const b = color2.b / range;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    let d;
    if (max !== min) {
      d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = hueValue(r, g, b, d, max);
      h = h * 60 + 0.5;
    }
    return [h | 0, s || 0, l];
  }
  function calln(f, a, b, c) {
    return (Array.isArray(a) ? f(a[0], a[1], a[2]) : f(a, b, c)).map(n2b);
  }
  function hsl2rgb(h, s, l) {
    return calln(hsl2rgbn, h, s, l);
  }
  function hwb2rgb(h, w, b) {
    return calln(hwb2rgbn, h, w, b);
  }
  function hsv2rgb(h, s, v) {
    return calln(hsv2rgbn, h, s, v);
  }
  function hue(h) {
    return (h % 360 + 360) % 360;
  }
  function hueParse(str) {
    const m = HUE_RE.exec(str);
    let v;
    if (!m) {
      return void 0;
    }
    const a = parseAlpha(m[5], m[6]);
    const h = hue(+m[2]);
    const p1 = +m[3] / 100;
    const p2 = +m[4] / 100;
    if (m[1] === "hwb") {
      v = hwb2rgb(h, p1, p2);
    } else if (m[1] === "hsv") {
      v = hsv2rgb(h, p1, p2);
    } else {
      v = hsl2rgb(h, p1, p2);
    }
    return {
      a,
      b: v[2],
      g: v[1],
      r: v[0]
    };
  }
  function rotate(color2, degrees) {
    const h = rgb2hsl(color2);
    const rgb = hsl2rgbn(hue(h[0] + degrees), h[1], h[2]);
    color2.r = n2b(rgb[0]);
    color2.g = n2b(rgb[1]);
    color2.b = n2b(rgb[2]);
  }
  function hslString(color2) {
    if (!color2) {
      return void 0;
    }
    const a = rgb2hsl(color2);
    const h = a[0];
    const s = n2p(a[1]);
    const l = n2p(a[2]);
    return color2.a < 255 ? `hsla(${h}, ${s}%, ${l}%, ${b2n(color2.a)})` : `hsl(${h}, ${s}%, ${l}%)`;
  }
  function unpack() {
    const unpacked = {};
    for (const entry of names.split(" ")) {
      const k = parseInt(entry.slice(-6), 16);
      unpacked[entry.slice(0, -6)] = [k >> 16 & 255, k >> 8 & 255, k & 255];
    }
    return unpacked;
  }
  function nameParse(str) {
    if (!names2) {
      names2 = unpack();
      names2.transparent = [0, 0, 0, 0];
    }
    const a = names2[str.toLowerCase()];
    return a && {
      a: a.length === 4 ? a[3] : 255,
      b: a[2],
      g: a[1],
      r: a[0]
    };
  }
  function linear2srgb(linear) {
    return linear <= 31308e-7 ? linear * 12.92 : linear ** (1 / 2.4) * 1.055 - 0.055;
  }
  function srgb2linear(srgb) {
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  }
  function interpolate(from, to, t) {
    const r = srgb2linear(b2n(from.r));
    const g = srgb2linear(b2n(from.g));
    const b = srgb2linear(b2n(from.b));
    return {
      a: from.a + t * (to.a - from.a),
      b: n2b(linear2srgb(b + t * (srgb2linear(b2n(to.b)) - b))),
      g: n2b(linear2srgb(g + t * (srgb2linear(b2n(to.g)) - g))),
      r: n2b(linear2srgb(r + t * (srgb2linear(b2n(to.r)) - r)))
    };
  }
  function rgb2oklab(r, g, b) {
    const R = srgb2linear(r / 255);
    const G = srgb2linear(g / 255);
    const B = srgb2linear(b / 255);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }
  function oklab2rgbn(L, a, b) {
    const l0 = L + 0.3963377774 * a + 0.2158037573 * b;
    const m0 = L - 0.1055613458 * a - 0.0638541728 * b;
    const s0 = L - 0.0894841775 * a - 1.291485548 * b;
    const l = l0 * l0 * l0;
    const m = m0 * m0 * m0;
    const s = s0 * s0 * s0;
    return [
      linear2srgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      linear2srgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      linear2srgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
    ];
  }
  function rgb2oklch(color2) {
    const [L, a, b] = rgb2oklab(color2.r, color2.g, color2.b);
    const C = Math.hypot(a, b);
    let H = 0;
    if (C >= 1e-4) {
      H = Math.atan2(b, a) * 180 / Math.PI;
      if (H < 0) {
        H += 360;
      }
    }
    return [L, C, H];
  }
  function oklch2rgb(l, c, h) {
    let L;
    let C;
    let H;
    if (Array.isArray(l)) {
      L = l[0];
      C = l[1];
      H = l[2];
    } else {
      L = l;
      C = c;
      H = h;
    }
    const rad = H * Math.PI / 180;
    const rgb = oklab2rgbn(L, C * Math.cos(rad), C * Math.sin(rad));
    rgb[0] = n2b(rgb[0]);
    rgb[1] = n2b(rgb[1]);
    rgb[2] = n2b(rgb[2]);
    return rgb;
  }
  function component(v) {
    return v === "none" ? 0 : +v;
  }
  function oklchParse(str) {
    const m = OKLCH_RE.exec(str);
    if (!m) {
      return void 0;
    }
    const rawL = component(m[1]);
    const l = lim(m[2] ? rawL / 100 : rawL, 0, 1);
    const rawC = component(m[3]);
    const c = Math.max(m[4] ? rawC / 100 * 0.4 : rawC, 0);
    const h = component(m[5]) * (m[6] ? HUE_UNITS[m[6]] : 1);
    const a = parseAlpha(m[7], !!m[8]);
    const rgb = oklch2rgb(l, c, h);
    return {
      a,
      b: rgb[2],
      g: rgb[1],
      r: rgb[0]
    };
  }
  function oklchString(color2) {
    if (!color2) {
      return void 0;
    }
    const [L, C, H] = rgb2oklch(color2);
    const l = Math.round(L * 1e4) / 1e4;
    const c = Math.round(C * 1e4) / 1e4;
    const h = Math.round(H * 100) / 100;
    return color2.a < 255 ? `oklch(${l} ${c} ${h} / ${b2n(color2.a)})` : `oklch(${l} ${c} ${h})`;
  }
  function rgbParse(str) {
    const m = RGB_RE.exec(str);
    let a = 255;
    let r, g, b;
    if (!m) {
      return void 0;
    }
    if (m[7] !== void 0) {
      const v = +m[7];
      a = m[8] ? p2b(v) : lim(v * 255, 0, 255);
    }
    r = +m[1];
    g = +m[3];
    b = +m[5];
    r = m[2] ? p2b(r) : round(lim(r, 0, 255));
    g = m[4] ? p2b(g) : round(lim(g, 0, 255));
    b = m[6] ? p2b(b) : round(lim(b, 0, 255));
    return {
      a,
      b,
      g,
      r
    };
  }
  function rgbString(color2) {
    return color2 && (color2.a < 255 ? `rgba(${color2.r}, ${color2.g}, ${color2.b}, ${b2n(color2.a)})` : `rgb(${color2.r}, ${color2.g}, ${color2.b})`);
  }
  function modHSL(v, i2, ratio) {
    if (v) {
      const tmp = rgb2hsl(v);
      tmp[i2] = Math.max(0, Math.min(tmp[i2] + tmp[i2] * ratio, i2 === 0 ? 360 : 1));
      const rgb = hsl2rgbn(tmp[0], tmp[1], tmp[2]);
      v.r = n2b(rgb[0]);
      v.g = n2b(rgb[1]);
      v.b = n2b(rgb[2]);
    }
  }
  function clone(v, proto) {
    return v ? Object.assign(proto || {}, v) : v;
  }
  function fromObject(input) {
    let v = { a: 255, b: 0, g: 0, r: 0 };
    if (Array.isArray(input)) {
      if (input.length >= 3) {
        v = { a: 255, b: input[2], g: input[1], r: input[0] };
        if (input.length > 3) {
          v.a = n2b(input[3]);
        }
      }
    } else {
      v = clone(input, { a: 1, b: 0, g: 0, r: 0 });
      v.a = n2b(v.a);
    }
    return v;
  }
  function functionParse(str) {
    const clean = (str.indexOf("/*") === -1 ? str : str.replace(COMMENT_REGEXP, "")).trim();
    const first = clean.charAt(0);
    if (first === "r") {
      return rgbParse(clean);
    }
    if (first === "o") {
      return oklchParse(clean);
    }
    return hueParse(clean);
  }
  var lim, map2, hex, h1, h2, eq, isShort, alpha, HUE_RE, names, names2, OKLCH_RE, HUE_UNITS, NUMBER, RGB_RE, COMMENT_REGEXP, Color;
  var init_color_esm = __esm({
    "node_modules/@kurkle/color/dist/color.esm.js"() {
      lim = (value, min, max) => Math.max(Math.min(value, max), min);
      map2 = {
        0: 0,
        1: 1,
        2: 2,
        3: 3,
        4: 4,
        5: 5,
        6: 6,
        7: 7,
        8: 8,
        9: 9,
        A: 10,
        a: 10,
        B: 11,
        b: 11,
        C: 12,
        c: 12,
        D: 13,
        d: 13,
        E: 14,
        e: 14,
        F: 15,
        f: 15
      };
      hex = [..."0123456789ABCDEF"];
      h1 = (b) => hex[b & 15];
      h2 = (b) => hex[(b & 240) >> 4] + hex[b & 15];
      eq = (b) => (b & 240) >> 4 === (b & 15);
      isShort = (v) => eq(v.r) && eq(v.g) && eq(v.b) && eq(v.a);
      alpha = (a, f) => a < 255 ? f(a) : "";
      HUE_RE = /^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;
      names = "alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkgreya9a9a9 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkslategrey2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dimgrey696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f grey808080 honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightgreyd3d3d3 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightslategrey778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 slategrey708090 snowfffafa springgreen00ff7f steelblue4682b4 tand2b48c teal008080 thistled8bfd8 tomatoff6347 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32";
      OKLCH_RE = /^oklch\(\s*([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(deg|rad|grad|turn)?(?:[\s,/]+([-+.e\d]+|none)(%)?)?\s*\)$/;
      HUE_UNITS = {
        deg: 1,
        grad: 0.9,
        rad: 180 / Math.PI,
        turn: 360
      };
      NUMBER = String.raw`([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)`;
      RGB_RE = new RegExp(
        String.raw`^rgba?\(\s*${NUMBER}(%)?[\s,]+${NUMBER}(%)?[\s,]+${NUMBER}(%)?(?:[\s,/]+${NUMBER}(%)?)?\s*\)$`
      );
      COMMENT_REGEXP = /\/\*[\s\S]*?\*\//g;
      Color = class _Color {
        /**
         * constructor
         * @param input
         */
        constructor(input) {
          if (input instanceof _Color) {
            return input;
          }
          const type = typeof input;
          let v;
          if (type === "object") {
            v = fromObject(input);
          } else if (type === "string") {
            v = hexParse(input) || nameParse(input) || functionParse(input);
          }
          this.h = v;
          this.i = !!v;
        }
        /**
         * `true` if this is a valid color
         * @returns {boolean}
         */
        get valid() {
          return this.i;
        }
        /**
         * @returns {RGBA} - the color
         */
        get rgb() {
          const v = clone(this.h);
          if (v) {
            v.a = b2n(v.a);
          }
          return v;
        }
        /**
         * @param obj - the color
         */
        set rgb(obj) {
          this.h = fromObject(obj);
        }
        /**
         * rgb(a) string
         * @return {string|undefined}
         */
        rgbString() {
          return this.i ? rgbString(this.h) : void 0;
        }
        /**
         * hex string
         * @return {string|undefined}
         */
        hexString() {
          return this.i ? hexString(this.h) : void 0;
        }
        /**
         * hsl(a) string
         * @return {string|undefined}
         */
        hslString() {
          return this.i ? hslString(this.h) : void 0;
        }
        /**
         * oklch string
         * @return {string|undefined}
         */
        oklchString() {
          return this.i ? oklchString(this.h) : void 0;
        }
        /**
         * Mix another color to this color.
         * @param color - Color to mix in
         * @param weight - 0..1
         * @returns {Color}
         */
        mix(color2, weight = 0.5) {
          if (color2) {
            const v1 = this.h;
            const v2 = color2.h;
            const a1 = b2n(v1.a);
            const a2 = b2n(v2.a);
            const w = 2 * weight - 1;
            const a = a1 - a2;
            const w1 = ((w * a === -1 ? w : (w + a) / (1 + w * a)) + 1) / 2;
            const w2 = 1 - w1;
            v1.r = 255 & w1 * v1.r + w2 * v2.r + 0.5;
            v1.g = 255 & w1 * v1.g + w2 * v2.g + 0.5;
            v1.b = 255 & w1 * v1.b + w2 * v2.b + 0.5;
            v1.a = n2b(weight * a1 + (1 - weight) * a2);
          }
          return this;
        }
        /**
         * Interpolate a color value between this and `color`
         * @param color
         * @param t - 0..1
         * @returns {Color}
         */
        interpolate(color2, t) {
          if (color2) {
            this.h = interpolate(this.h, color2.h, t);
          }
          return this;
        }
        /**
         * Clone
         * @returns {Color}
         */
        clone() {
          return new _Color(this.rgb);
        }
        /**
         * Set alpha
         * @param a - the alpha [0..1]
         * @returns {Color}
         */
        alpha(a) {
          this.h.a = n2b(a);
          return this;
        }
        /**
         * Make clearer
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        clearer(ratio) {
          const rgb = this.h;
          rgb.a *= 1 - ratio;
          return this;
        }
        /**
         * Convert to grayscale
         * @returns {Color}
         */
        greyscale() {
          const rgb = this.h;
          const val = round(rgb.r * 0.3 + rgb.g * 0.59 + rgb.b * 0.11);
          rgb.r = rgb.g = rgb.b = val;
          return this;
        }
        /**
         * Opaquer
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        opaquer(ratio) {
          const rgb = this.h;
          rgb.a *= 1 + ratio;
          return this;
        }
        /**
         * Negates the rgb value
         * @returns {Color}
         */
        negate() {
          const v = this.h;
          v.r = 255 - v.r;
          v.g = 255 - v.g;
          v.b = 255 - v.b;
          return this;
        }
        /**
         * Lighten
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        lighten(ratio) {
          modHSL(this.h, 2, ratio);
          return this;
        }
        /**
         * Darken
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        darken(ratio) {
          modHSL(this.h, 2, -ratio);
          return this;
        }
        /**
         * Saturate
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        saturate(ratio) {
          modHSL(this.h, 1, ratio);
          return this;
        }
        /**
         * Desaturate
         * @param ratio - ratio [0..1]
         * @returns {Color}
         */
        desaturate(ratio) {
          modHSL(this.h, 1, -ratio);
          return this;
        }
        /**
         * Rotate
         * @param deg - degrees to rotate
         * @returns {Color}
         */
        rotate(deg) {
          rotate(this.h, deg);
          return this;
        }
      };
    }
  });

  // node_modules/chart.js/dist/chunks/helpers.dataset.js
  function isPatternOrGradient(value) {
    if (value && typeof value === "object") {
      const type = value.toString();
      return type === "[object CanvasPattern]" || type === "[object CanvasGradient]";
    }
    return false;
  }
  function color(value) {
    return isPatternOrGradient(value) ? value : new Color(value);
  }
  function getHoverColor(value) {
    return isPatternOrGradient(value) ? value : new Color(value).saturate(0.5).darken(0.1).hexString();
  }
  function noop() {
  }
  function isNullOrUndef(value) {
    return value === null || value === void 0;
  }
  function isArray(value) {
    if (Array.isArray && Array.isArray(value)) {
      return true;
    }
    const type = Object.prototype.toString.call(value);
    if (type.slice(0, 7) === "[object" && type.slice(-6) === "Array]") {
      return true;
    }
    return false;
  }
  function isObject(value) {
    return value !== null && Object.prototype.toString.call(value) === "[object Object]";
  }
  function isNumberFinite(value) {
    return (typeof value === "number" || value instanceof Number) && isFinite(+value);
  }
  function finiteOrDefault(value, defaultValue) {
    return isNumberFinite(value) ? value : defaultValue;
  }
  function valueOrDefault(value, defaultValue) {
    return typeof value === "undefined" ? defaultValue : value;
  }
  function callback(fn, args, thisArg) {
    if (fn && typeof fn.call === "function") {
      return fn.apply(thisArg, args);
    }
  }
  function each(loopable, fn, thisArg, reverse) {
    let i2, len, keys;
    if (isArray(loopable)) {
      len = loopable.length;
      if (reverse) {
        for (i2 = len - 1; i2 >= 0; i2--) {
          fn.call(thisArg, loopable[i2], i2);
        }
      } else {
        for (i2 = 0; i2 < len; i2++) {
          fn.call(thisArg, loopable[i2], i2);
        }
      }
    } else if (isObject(loopable)) {
      keys = Object.keys(loopable);
      len = keys.length;
      for (i2 = 0; i2 < len; i2++) {
        fn.call(thisArg, loopable[keys[i2]], keys[i2]);
      }
    }
  }
  function _elementsEqual(a0, a1) {
    let i2, ilen, v0, v1;
    if (!a0 || !a1 || a0.length !== a1.length) {
      return false;
    }
    for (i2 = 0, ilen = a0.length; i2 < ilen; ++i2) {
      v0 = a0[i2];
      v1 = a1[i2];
      if (v0.datasetIndex !== v1.datasetIndex || v0.index !== v1.index) {
        return false;
      }
    }
    return true;
  }
  function clone2(source) {
    if (isArray(source)) {
      return source.map(clone2);
    }
    if (isObject(source)) {
      const target = /* @__PURE__ */ Object.create(null);
      const keys = Object.keys(source);
      const klen = keys.length;
      let k = 0;
      for (; k < klen; ++k) {
        target[keys[k]] = clone2(source[keys[k]]);
      }
      return target;
    }
    return source;
  }
  function isValidKey(key) {
    return [
      "__proto__",
      "prototype",
      "constructor"
    ].indexOf(key) === -1;
  }
  function _merger(key, target, source, options) {
    if (!isValidKey(key)) {
      return;
    }
    const tval = target[key];
    const sval = source[key];
    if (isObject(tval) && isObject(sval)) {
      merge(tval, sval, options);
    } else {
      target[key] = clone2(sval);
    }
  }
  function merge(target, source, options) {
    const sources = isArray(source) ? source : [
      source
    ];
    const ilen = sources.length;
    if (!isObject(target)) {
      return target;
    }
    options = options || {};
    const merger = options.merger || _merger;
    let current;
    for (let i2 = 0; i2 < ilen; ++i2) {
      current = sources[i2];
      if (!isObject(current)) {
        continue;
      }
      const keys = Object.keys(current);
      for (let k = 0, klen = keys.length; k < klen; ++k) {
        merger(keys[k], target, current, options);
      }
    }
    return target;
  }
  function mergeIf(target, source) {
    return merge(target, source, {
      merger: _mergerIf
    });
  }
  function _mergerIf(key, target, source) {
    if (!isValidKey(key)) {
      return;
    }
    const tval = target[key];
    const sval = source[key];
    if (isObject(tval) && isObject(sval)) {
      mergeIf(tval, sval);
    } else if (!Object.prototype.hasOwnProperty.call(target, key)) {
      target[key] = clone2(sval);
    }
  }
  function _splitKey(key) {
    const parts = key.split(".");
    const keys = [];
    let tmp = "";
    for (const part of parts) {
      tmp += part;
      if (tmp.endsWith("\\")) {
        tmp = tmp.slice(0, -1) + ".";
      } else {
        keys.push(tmp);
        tmp = "";
      }
    }
    return keys;
  }
  function _getKeyResolver(key) {
    const keys = _splitKey(key);
    return (obj) => {
      for (const k of keys) {
        if (k === "") {
          break;
        }
        obj = obj && obj[k];
      }
      return obj;
    };
  }
  function resolveObjectKey(obj, key) {
    const resolver = keyResolvers[key] || (keyResolvers[key] = _getKeyResolver(key));
    return resolver(obj);
  }
  function _capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  function _isClickEvent(e) {
    return e.type === "mouseup" || e.type === "click" || e.type === "contextmenu";
  }
  function almostEquals(x, y, epsilon) {
    return Math.abs(x - y) < epsilon;
  }
  function niceNum(range) {
    const roundedRange = Math.round(range);
    range = almostEquals(range, roundedRange, range / 1e3) ? roundedRange : range;
    const niceRange = Math.pow(10, Math.floor(log10(range)));
    const fraction = range / niceRange;
    const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    return niceFraction * niceRange;
  }
  function _factorize(value) {
    const result = [];
    const sqrt = Math.sqrt(value);
    let i2;
    for (i2 = 1; i2 < sqrt; i2++) {
      if (value % i2 === 0) {
        result.push(i2);
        result.push(value / i2);
      }
    }
    if (sqrt === (sqrt | 0)) {
      result.push(sqrt);
    }
    result.sort((a, b) => a - b).pop();
    return result;
  }
  function isNonPrimitive(n) {
    return typeof n === "symbol" || typeof n === "object" && n !== null && !(Symbol.toPrimitive in n || "toString" in n || "valueOf" in n);
  }
  function isNumber(n) {
    return !isNonPrimitive(n) && !isNaN(parseFloat(n)) && isFinite(n);
  }
  function almostWhole(x, epsilon) {
    const rounded = Math.round(x);
    return rounded - epsilon <= x && rounded + epsilon >= x;
  }
  function _setMinAndMaxByKey(array, target, property) {
    let i2, ilen, value;
    for (i2 = 0, ilen = array.length; i2 < ilen; i2++) {
      value = array[i2][property];
      if (!isNaN(value)) {
        target.min = Math.min(target.min, value);
        target.max = Math.max(target.max, value);
      }
    }
  }
  function toRadians(degrees) {
    return degrees * (PI / 180);
  }
  function toDegrees(radians) {
    return radians * (180 / PI);
  }
  function _decimalPlaces(x) {
    if (!isNumberFinite(x)) {
      return;
    }
    let e = 1;
    let p = 0;
    while (Math.round(x * e) / e !== x) {
      e *= 10;
      p++;
    }
    return p;
  }
  function getAngleFromPoint(centrePoint, anglePoint) {
    const distanceFromXCenter = anglePoint.x - centrePoint.x;
    const distanceFromYCenter = anglePoint.y - centrePoint.y;
    const radialDistanceFromCenter = Math.sqrt(distanceFromXCenter * distanceFromXCenter + distanceFromYCenter * distanceFromYCenter);
    let angle = Math.atan2(distanceFromYCenter, distanceFromXCenter);
    if (angle < -0.5 * PI) {
      angle += TAU;
    }
    return {
      angle,
      distance: radialDistanceFromCenter
    };
  }
  function distanceBetweenPoints(pt1, pt2) {
    return Math.sqrt(Math.pow(pt2.x - pt1.x, 2) + Math.pow(pt2.y - pt1.y, 2));
  }
  function _angleDiff(a, b) {
    return (a - b + PITAU) % TAU - PI;
  }
  function _normalizeAngle(a) {
    return (a % TAU + TAU) % TAU;
  }
  function _angleBetween(angle, start, end, sameAngleIsFullCircle) {
    const a = _normalizeAngle(angle);
    const s = _normalizeAngle(start);
    const e = _normalizeAngle(end);
    const angleToStart = _normalizeAngle(s - a);
    const angleToEnd = _normalizeAngle(e - a);
    const startToAngle = _normalizeAngle(a - s);
    const endToAngle = _normalizeAngle(a - e);
    return a === s || a === e || sameAngleIsFullCircle && s === e || angleToStart > angleToEnd && startToAngle < endToAngle;
  }
  function _limitValue(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function _int16Range(value) {
    return _limitValue(value, -32768, 32767);
  }
  function _isBetween(value, start, end, epsilon = 1e-6) {
    return value >= Math.min(start, end) - epsilon && value <= Math.max(start, end) + epsilon;
  }
  function toFontString(font) {
    if (!font || isNullOrUndef(font.size) || isNullOrUndef(font.family)) {
      return null;
    }
    return (font.style ? font.style + " " : "") + (font.weight ? font.weight + " " : "") + font.size + "px " + font.family;
  }
  function _measureText(ctx, data, gc, longest, string) {
    let textWidth = data[string];
    if (!textWidth) {
      textWidth = data[string] = ctx.measureText(string).width;
      gc.push(string);
    }
    if (textWidth > longest) {
      longest = textWidth;
    }
    return longest;
  }
  function _longestText(ctx, font, arrayOfThings, cache) {
    cache = cache || {};
    let data = cache.data = cache.data || {};
    let gc = cache.garbageCollect = cache.garbageCollect || [];
    if (cache.font !== font) {
      data = cache.data = {};
      gc = cache.garbageCollect = [];
      cache.font = font;
    }
    ctx.save();
    ctx.font = font;
    let longest = 0;
    const ilen = arrayOfThings.length;
    let i2, j, jlen, thing, nestedThing;
    for (i2 = 0; i2 < ilen; i2++) {
      thing = arrayOfThings[i2];
      if (thing !== void 0 && thing !== null && !isArray(thing)) {
        longest = _measureText(ctx, data, gc, longest, thing);
      } else if (isArray(thing)) {
        for (j = 0, jlen = thing.length; j < jlen; j++) {
          nestedThing = thing[j];
          if (nestedThing !== void 0 && nestedThing !== null && !isArray(nestedThing)) {
            longest = _measureText(ctx, data, gc, longest, nestedThing);
          }
        }
      }
    }
    ctx.restore();
    const gcLen = gc.length / 2;
    if (gcLen > arrayOfThings.length) {
      for (i2 = 0; i2 < gcLen; i2++) {
        delete data[gc[i2]];
      }
      gc.splice(0, gcLen);
    }
    return longest;
  }
  function _alignPixel(chart, pixel, width) {
    const devicePixelRatio = chart.currentDevicePixelRatio;
    const halfWidth = width !== 0 ? Math.max(width / 2, 0.5) : 0;
    return Math.round((pixel - halfWidth) * devicePixelRatio) / devicePixelRatio + halfWidth;
  }
  function clearCanvas(canvas, ctx) {
    if (!ctx && !canvas) {
      return;
    }
    ctx = ctx || canvas.getContext("2d");
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  function drawPoint(ctx, options, x, y) {
    drawPointLegend(ctx, options, x, y, null);
  }
  function drawPointLegend(ctx, options, x, y, w) {
    let type, xOffset, yOffset, size, cornerRadius, width, xOffsetW, yOffsetW;
    const style = options.pointStyle;
    const rotation = options.rotation;
    const radius = options.radius;
    let rad = (rotation || 0) * RAD_PER_DEG;
    if (style && typeof style === "object") {
      type = style.toString();
      if (type === "[object HTMLImageElement]" || type === "[object HTMLCanvasElement]") {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rad);
        ctx.drawImage(style, -style.width / 2, -style.height / 2, style.width, style.height);
        ctx.restore();
        return;
      }
    }
    if (isNaN(radius) || radius <= 0) {
      return;
    }
    ctx.beginPath();
    switch (style) {
      // Default includes circle
      default:
        if (w) {
          ctx.ellipse(x, y, w / 2, radius, 0, 0, TAU);
        } else {
          ctx.arc(x, y, radius, 0, TAU);
        }
        ctx.closePath();
        break;
      case "triangle":
        width = w ? w / 2 : radius;
        ctx.moveTo(x + Math.sin(rad) * width, y - Math.cos(rad) * radius);
        rad += TWO_THIRDS_PI;
        ctx.lineTo(x + Math.sin(rad) * width, y - Math.cos(rad) * radius);
        rad += TWO_THIRDS_PI;
        ctx.lineTo(x + Math.sin(rad) * width, y - Math.cos(rad) * radius);
        ctx.closePath();
        break;
      case "rectRounded":
        cornerRadius = radius * 0.516;
        size = radius - cornerRadius;
        xOffset = Math.cos(rad + QUARTER_PI) * size;
        xOffsetW = Math.cos(rad + QUARTER_PI) * (w ? w / 2 - cornerRadius : size);
        yOffset = Math.sin(rad + QUARTER_PI) * size;
        yOffsetW = Math.sin(rad + QUARTER_PI) * (w ? w / 2 - cornerRadius : size);
        ctx.arc(x - xOffsetW, y - yOffset, cornerRadius, rad - PI, rad - HALF_PI);
        ctx.arc(x + yOffsetW, y - xOffset, cornerRadius, rad - HALF_PI, rad);
        ctx.arc(x + xOffsetW, y + yOffset, cornerRadius, rad, rad + HALF_PI);
        ctx.arc(x - yOffsetW, y + xOffset, cornerRadius, rad + HALF_PI, rad + PI);
        ctx.closePath();
        break;
      case "rect":
        if (!rotation) {
          size = Math.SQRT1_2 * radius;
          width = w ? w / 2 : size;
          ctx.rect(x - width, y - size, 2 * width, 2 * size);
          break;
        }
        rad += QUARTER_PI;
      /* falls through */
      case "rectRot":
        xOffsetW = Math.cos(rad) * (w ? w / 2 : radius);
        xOffset = Math.cos(rad) * radius;
        yOffset = Math.sin(rad) * radius;
        yOffsetW = Math.sin(rad) * (w ? w / 2 : radius);
        ctx.moveTo(x - xOffsetW, y - yOffset);
        ctx.lineTo(x + yOffsetW, y - xOffset);
        ctx.lineTo(x + xOffsetW, y + yOffset);
        ctx.lineTo(x - yOffsetW, y + xOffset);
        ctx.closePath();
        break;
      case "crossRot":
        rad += QUARTER_PI;
      /* falls through */
      case "cross":
        xOffsetW = Math.cos(rad) * (w ? w / 2 : radius);
        xOffset = Math.cos(rad) * radius;
        yOffset = Math.sin(rad) * radius;
        yOffsetW = Math.sin(rad) * (w ? w / 2 : radius);
        ctx.moveTo(x - xOffsetW, y - yOffset);
        ctx.lineTo(x + xOffsetW, y + yOffset);
        ctx.moveTo(x + yOffsetW, y - xOffset);
        ctx.lineTo(x - yOffsetW, y + xOffset);
        break;
      case "star":
        xOffsetW = Math.cos(rad) * (w ? w / 2 : radius);
        xOffset = Math.cos(rad) * radius;
        yOffset = Math.sin(rad) * radius;
        yOffsetW = Math.sin(rad) * (w ? w / 2 : radius);
        ctx.moveTo(x - xOffsetW, y - yOffset);
        ctx.lineTo(x + xOffsetW, y + yOffset);
        ctx.moveTo(x + yOffsetW, y - xOffset);
        ctx.lineTo(x - yOffsetW, y + xOffset);
        rad += QUARTER_PI;
        xOffsetW = Math.cos(rad) * (w ? w / 2 : radius);
        xOffset = Math.cos(rad) * radius;
        yOffset = Math.sin(rad) * radius;
        yOffsetW = Math.sin(rad) * (w ? w / 2 : radius);
        ctx.moveTo(x - xOffsetW, y - yOffset);
        ctx.lineTo(x + xOffsetW, y + yOffset);
        ctx.moveTo(x + yOffsetW, y - xOffset);
        ctx.lineTo(x - yOffsetW, y + xOffset);
        break;
      case "line":
        xOffset = w ? w / 2 : Math.cos(rad) * radius;
        yOffset = Math.sin(rad) * radius;
        ctx.moveTo(x - xOffset, y - yOffset);
        ctx.lineTo(x + xOffset, y + yOffset);
        break;
      case "dash":
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(rad) * (w ? w / 2 : radius), y + Math.sin(rad) * radius);
        break;
      case false:
        ctx.closePath();
        break;
    }
    ctx.fill();
    if (options.borderWidth > 0) {
      ctx.stroke();
    }
  }
  function _isPointInArea(point, area, margin) {
    margin = margin || 0.5;
    return !area || point && point.x > area.left - margin && point.x < area.right + margin && point.y > area.top - margin && point.y < area.bottom + margin;
  }
  function clipArea(ctx, area) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.left, area.top, area.right - area.left, area.bottom - area.top);
    ctx.clip();
  }
  function unclipArea(ctx) {
    ctx.restore();
  }
  function _steppedLineTo(ctx, previous, target, flip, mode) {
    if (!previous) {
      return ctx.lineTo(target.x, target.y);
    }
    if (mode === "middle") {
      const midpoint = (previous.x + target.x) / 2;
      ctx.lineTo(midpoint, previous.y);
      ctx.lineTo(midpoint, target.y);
    } else if (mode === "after" !== !!flip) {
      ctx.lineTo(previous.x, target.y);
    } else {
      ctx.lineTo(target.x, previous.y);
    }
    ctx.lineTo(target.x, target.y);
  }
  function _bezierCurveTo(ctx, previous, target, flip) {
    if (!previous) {
      return ctx.lineTo(target.x, target.y);
    }
    ctx.bezierCurveTo(flip ? previous.cp1x : previous.cp2x, flip ? previous.cp1y : previous.cp2y, flip ? target.cp2x : target.cp1x, flip ? target.cp2y : target.cp1y, target.x, target.y);
  }
  function setRenderOpts(ctx, opts) {
    if (opts.translation) {
      ctx.translate(opts.translation[0], opts.translation[1]);
    }
    if (!isNullOrUndef(opts.rotation)) {
      ctx.rotate(opts.rotation);
    }
    if (opts.color) {
      ctx.fillStyle = opts.color;
    }
    if (opts.textAlign) {
      ctx.textAlign = opts.textAlign;
    }
    if (opts.textBaseline) {
      ctx.textBaseline = opts.textBaseline;
    }
  }
  function decorateText(ctx, x, y, line, opts) {
    if (opts.strikethrough || opts.underline) {
      const metrics = ctx.measureText(line);
      const left = x - metrics.actualBoundingBoxLeft;
      const right = x + metrics.actualBoundingBoxRight;
      const top = y - metrics.actualBoundingBoxAscent;
      const bottom = y + metrics.actualBoundingBoxDescent;
      const yDecoration = opts.strikethrough ? (top + bottom) / 2 : bottom;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.lineWidth = opts.decorationWidth || 2;
      ctx.moveTo(left, yDecoration);
      ctx.lineTo(right, yDecoration);
      ctx.stroke();
    }
  }
  function drawBackdrop(ctx, opts) {
    const oldColor = ctx.fillStyle;
    ctx.fillStyle = opts.color;
    ctx.fillRect(opts.left, opts.top, opts.width, opts.height);
    ctx.fillStyle = oldColor;
  }
  function renderText(ctx, text, x, y, font, opts = {}) {
    const lines = isArray(text) ? text : [
      text
    ];
    const stroke = opts.strokeWidth > 0 && opts.strokeColor !== "";
    let i2, line;
    ctx.save();
    ctx.font = font.string;
    setRenderOpts(ctx, opts);
    for (i2 = 0; i2 < lines.length; ++i2) {
      line = lines[i2];
      if (opts.backdrop) {
        drawBackdrop(ctx, opts.backdrop);
      }
      if (stroke) {
        if (opts.strokeColor) {
          ctx.strokeStyle = opts.strokeColor;
        }
        if (!isNullOrUndef(opts.strokeWidth)) {
          ctx.lineWidth = opts.strokeWidth;
        }
        ctx.strokeText(line, x, y, opts.maxWidth);
      }
      ctx.fillText(line, x, y, opts.maxWidth);
      decorateText(ctx, x, y, line, opts);
      y += Number(font.lineHeight);
    }
    ctx.restore();
  }
  function addRoundedRectPath(ctx, rect) {
    const { x, y, w, h, radius } = rect;
    ctx.arc(x + radius.topLeft, y + radius.topLeft, radius.topLeft, 1.5 * PI, PI, true);
    ctx.lineTo(x, y + h - radius.bottomLeft);
    ctx.arc(x + radius.bottomLeft, y + h - radius.bottomLeft, radius.bottomLeft, PI, HALF_PI, true);
    ctx.lineTo(x + w - radius.bottomRight, y + h);
    ctx.arc(x + w - radius.bottomRight, y + h - radius.bottomRight, radius.bottomRight, HALF_PI, 0, true);
    ctx.lineTo(x + w, y + radius.topRight);
    ctx.arc(x + w - radius.topRight, y + radius.topRight, radius.topRight, 0, -HALF_PI, true);
    ctx.lineTo(x + radius.topLeft, y);
  }
  function _lookup(table, value, cmp) {
    cmp = cmp || ((index2) => table[index2] < value);
    let hi = table.length - 1;
    let lo = 0;
    let mid;
    while (hi - lo > 1) {
      mid = lo + hi >> 1;
      if (cmp(mid)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return {
      lo,
      hi
    };
  }
  function _filterBetween(values, min, max) {
    let start = 0;
    let end = values.length;
    while (start < end && values[start] < min) {
      start++;
    }
    while (end > start && values[end - 1] > max) {
      end--;
    }
    return start > 0 || end < values.length ? values.slice(start, end) : values;
  }
  function listenArrayEvents(array, listener) {
    if (array._chartjs) {
      array._chartjs.listeners.push(listener);
      return;
    }
    Object.defineProperty(array, "_chartjs", {
      configurable: true,
      enumerable: false,
      value: {
        listeners: [
          listener
        ]
      }
    });
    arrayEvents.forEach((key) => {
      const method = "_onData" + _capitalize(key);
      const base = array[key];
      Object.defineProperty(array, key, {
        configurable: true,
        enumerable: false,
        value(...args) {
          const res = base.apply(this, args);
          array._chartjs.listeners.forEach((object) => {
            if (typeof object[method] === "function") {
              object[method](...args);
            }
          });
          return res;
        }
      });
    });
  }
  function unlistenArrayEvents(array, listener) {
    const stub = array._chartjs;
    if (!stub) {
      return;
    }
    const listeners = stub.listeners;
    const index2 = listeners.indexOf(listener);
    if (index2 !== -1) {
      listeners.splice(index2, 1);
    }
    if (listeners.length > 0) {
      return;
    }
    arrayEvents.forEach((key) => {
      delete array[key];
    });
    delete array._chartjs;
  }
  function _arrayUnique(items) {
    const set2 = new Set(items);
    if (set2.size === items.length) {
      return items;
    }
    return Array.from(set2);
  }
  function _createResolver(scopes, prefixes = [
    ""
  ], rootScopes, fallback, getTarget = () => scopes[0]) {
    const finalRootScopes = rootScopes || scopes;
    if (typeof fallback === "undefined") {
      fallback = _resolve("_fallback", scopes);
    }
    const cache = {
      [Symbol.toStringTag]: "Object",
      _cacheable: true,
      _scopes: scopes,
      _rootScopes: finalRootScopes,
      _fallback: fallback,
      _getTarget: getTarget,
      override: (scope) => _createResolver([
        scope,
        ...scopes
      ], prefixes, finalRootScopes, fallback)
    };
    return new Proxy(cache, {
      /**
      * A trap for the delete operator.
      */
      deleteProperty(target, prop) {
        delete target[prop];
        delete target._keys;
        delete scopes[0][prop];
        return true;
      },
      /**
      * A trap for getting property values.
      */
      get(target, prop) {
        return _cached(target, prop, () => _resolveWithPrefixes(prop, prefixes, scopes, target));
      },
      /**
      * A trap for Object.getOwnPropertyDescriptor.
      * Also used by Object.hasOwnProperty.
      */
      getOwnPropertyDescriptor(target, prop) {
        return Reflect.getOwnPropertyDescriptor(target._scopes[0], prop);
      },
      /**
      * A trap for Object.getPrototypeOf.
      */
      getPrototypeOf() {
        return Reflect.getPrototypeOf(scopes[0]);
      },
      /**
      * A trap for the in operator.
      */
      has(target, prop) {
        return getKeysFromAllScopes(target).includes(prop);
      },
      /**
      * A trap for Object.getOwnPropertyNames and Object.getOwnPropertySymbols.
      */
      ownKeys(target) {
        return getKeysFromAllScopes(target);
      },
      /**
      * A trap for setting property values.
      */
      set(target, prop, value) {
        const storage = target._storage || (target._storage = getTarget());
        target[prop] = storage[prop] = value;
        delete target._keys;
        return true;
      }
    });
  }
  function _attachContext(proxy, context, subProxy, descriptorDefaults) {
    const cache = {
      _cacheable: false,
      _proxy: proxy,
      _context: context,
      _subProxy: subProxy,
      _stack: /* @__PURE__ */ new Set(),
      _descriptors: _descriptors(proxy, descriptorDefaults),
      setContext: (ctx) => _attachContext(proxy, ctx, subProxy, descriptorDefaults),
      override: (scope) => _attachContext(proxy.override(scope), context, subProxy, descriptorDefaults)
    };
    return new Proxy(cache, {
      /**
      * A trap for the delete operator.
      */
      deleteProperty(target, prop) {
        delete target[prop];
        delete proxy[prop];
        return true;
      },
      /**
      * A trap for getting property values.
      */
      get(target, prop, receiver) {
        return _cached(target, prop, () => _resolveWithContext(target, prop, receiver));
      },
      /**
      * A trap for Object.getOwnPropertyDescriptor.
      * Also used by Object.hasOwnProperty.
      */
      getOwnPropertyDescriptor(target, prop) {
        return target._descriptors.allKeys ? Reflect.has(proxy, prop) ? {
          enumerable: true,
          configurable: true
        } : void 0 : Reflect.getOwnPropertyDescriptor(proxy, prop);
      },
      /**
      * A trap for Object.getPrototypeOf.
      */
      getPrototypeOf() {
        return Reflect.getPrototypeOf(proxy);
      },
      /**
      * A trap for the in operator.
      */
      has(target, prop) {
        return Reflect.has(proxy, prop);
      },
      /**
      * A trap for Object.getOwnPropertyNames and Object.getOwnPropertySymbols.
      */
      ownKeys() {
        return Reflect.ownKeys(proxy);
      },
      /**
      * A trap for setting property values.
      */
      set(target, prop, value) {
        proxy[prop] = value;
        delete target[prop];
        return true;
      }
    });
  }
  function _descriptors(proxy, defaults2 = {
    scriptable: true,
    indexable: true
  }) {
    const { _scriptable = defaults2.scriptable, _indexable = defaults2.indexable, _allKeys = defaults2.allKeys } = proxy;
    return {
      allKeys: _allKeys,
      scriptable: _scriptable,
      indexable: _indexable,
      isScriptable: isFunction(_scriptable) ? _scriptable : () => _scriptable,
      isIndexable: isFunction(_indexable) ? _indexable : () => _indexable
    };
  }
  function _cached(target, prop, resolve2) {
    if (Object.prototype.hasOwnProperty.call(target, prop) || prop === "constructor") {
      return target[prop];
    }
    const value = resolve2();
    target[prop] = value;
    return value;
  }
  function _resolveWithContext(target, prop, receiver) {
    const { _proxy, _context, _subProxy, _descriptors: descriptors2 } = target;
    let value = _proxy[prop];
    if (isFunction(value) && descriptors2.isScriptable(prop)) {
      value = _resolveScriptable(prop, value, target, receiver);
    }
    if (isArray(value) && value.length) {
      value = _resolveArray(prop, value, target, descriptors2.isIndexable);
    }
    if (needsSubResolver(prop, value)) {
      value = _attachContext(value, _context, _subProxy && _subProxy[prop], descriptors2);
    }
    return value;
  }
  function _resolveScriptable(prop, getValue, target, receiver) {
    const { _proxy, _context, _subProxy, _stack } = target;
    if (_stack.has(prop)) {
      throw new Error("Recursion detected: " + Array.from(_stack).join("->") + "->" + prop);
    }
    _stack.add(prop);
    let value = getValue(_context, _subProxy || receiver);
    _stack.delete(prop);
    if (needsSubResolver(prop, value)) {
      value = createSubResolver(_proxy._scopes, _proxy, prop, value);
    }
    return value;
  }
  function _resolveArray(prop, value, target, isIndexable) {
    const { _proxy, _context, _subProxy, _descriptors: descriptors2 } = target;
    if (typeof _context.index !== "undefined" && isIndexable(prop)) {
      return value[_context.index % value.length];
    } else if (isObject(value[0])) {
      const arr = value;
      const scopes = _proxy._scopes.filter((s) => s !== arr);
      value = [];
      for (const item of arr) {
        const resolver = createSubResolver(scopes, _proxy, prop, item);
        value.push(_attachContext(resolver, _context, _subProxy && _subProxy[prop], descriptors2));
      }
    }
    return value;
  }
  function resolveFallback(fallback, prop, value) {
    return isFunction(fallback) ? fallback(prop, value) : fallback;
  }
  function addScopes(set2, parentScopes, key, parentFallback, value) {
    for (const parent of parentScopes) {
      const scope = getScope$1(key, parent);
      if (scope) {
        set2.add(scope);
        const fallback = resolveFallback(scope._fallback, key, value);
        if (typeof fallback !== "undefined" && fallback !== key && fallback !== parentFallback) {
          return fallback;
        }
      } else if (scope === false && typeof parentFallback !== "undefined" && key !== parentFallback) {
        return null;
      }
    }
    return false;
  }
  function createSubResolver(parentScopes, resolver, prop, value) {
    const rootScopes = resolver._rootScopes;
    const fallback = resolveFallback(resolver._fallback, prop, value);
    const allScopes = [
      ...parentScopes,
      ...rootScopes
    ];
    const set2 = /* @__PURE__ */ new Set();
    set2.add(value);
    let key = addScopesFromKey(set2, allScopes, prop, fallback || prop, value);
    if (key === null) {
      return false;
    }
    if (typeof fallback !== "undefined" && fallback !== prop) {
      key = addScopesFromKey(set2, allScopes, fallback, key, value);
      if (key === null) {
        return false;
      }
    }
    return _createResolver(Array.from(set2), [
      ""
    ], rootScopes, fallback, () => subGetTarget(resolver, prop, value));
  }
  function addScopesFromKey(set2, allScopes, key, fallback, item) {
    while (key) {
      key = addScopes(set2, allScopes, key, fallback, item);
    }
    return key;
  }
  function subGetTarget(resolver, prop, value) {
    const parent = resolver._getTarget();
    if (!(prop in parent)) {
      parent[prop] = {};
    }
    const target = parent[prop];
    if (isArray(target) && isObject(value)) {
      return value;
    }
    return target || {};
  }
  function _resolveWithPrefixes(prop, prefixes, scopes, proxy) {
    let value;
    for (const prefix of prefixes) {
      value = _resolve(readKey(prefix, prop), scopes);
      if (typeof value !== "undefined") {
        return needsSubResolver(prop, value) ? createSubResolver(scopes, proxy, prop, value) : value;
      }
    }
  }
  function _resolve(key, scopes) {
    for (const scope of scopes) {
      if (!scope) {
        continue;
      }
      const value = scope[key];
      if (typeof value !== "undefined") {
        return value;
      }
    }
  }
  function getKeysFromAllScopes(target) {
    let keys = target._keys;
    if (!keys) {
      keys = target._keys = resolveKeysFromAllScopes(target._scopes);
    }
    return keys;
  }
  function resolveKeysFromAllScopes(scopes) {
    const set2 = /* @__PURE__ */ new Set();
    for (const scope of scopes) {
      for (const key of Object.keys(scope).filter((k) => !k.startsWith("_"))) {
        set2.add(key);
      }
    }
    return Array.from(set2);
  }
  function _parseObjectDataRadialScale(meta, data, start, count) {
    const { iScale } = meta;
    const { key = "r" } = this._parsing;
    const parsed = new Array(count);
    let i2, ilen, index2, item;
    for (i2 = 0, ilen = count; i2 < ilen; ++i2) {
      index2 = i2 + start;
      item = data[index2];
      parsed[i2] = {
        r: iScale.parse(resolveObjectKey(item, key), index2)
      };
    }
    return parsed;
  }
  function splineCurve(firstPoint, middlePoint, afterPoint, t) {
    const previous = firstPoint.skip ? middlePoint : firstPoint;
    const current = middlePoint;
    const next = afterPoint.skip ? middlePoint : afterPoint;
    const d01 = distanceBetweenPoints(current, previous);
    const d12 = distanceBetweenPoints(next, current);
    let s01 = d01 / (d01 + d12);
    let s12 = d12 / (d01 + d12);
    s01 = isNaN(s01) ? 0 : s01;
    s12 = isNaN(s12) ? 0 : s12;
    const fa = t * s01;
    const fb = t * s12;
    return {
      previous: {
        x: current.x - fa * (next.x - previous.x),
        y: current.y - fa * (next.y - previous.y)
      },
      next: {
        x: current.x + fb * (next.x - previous.x),
        y: current.y + fb * (next.y - previous.y)
      }
    };
  }
  function monotoneAdjust(points, deltaK, mK) {
    const pointsLen = points.length;
    let alphaK, betaK, tauK, squaredMagnitude, pointCurrent;
    let pointAfter = getPoint(points, 0);
    for (let i2 = 0; i2 < pointsLen - 1; ++i2) {
      pointCurrent = pointAfter;
      pointAfter = getPoint(points, i2 + 1);
      if (!pointCurrent || !pointAfter) {
        continue;
      }
      if (almostEquals(deltaK[i2], 0, EPSILON)) {
        mK[i2] = mK[i2 + 1] = 0;
        continue;
      }
      alphaK = mK[i2] / deltaK[i2];
      betaK = mK[i2 + 1] / deltaK[i2];
      squaredMagnitude = Math.pow(alphaK, 2) + Math.pow(betaK, 2);
      if (squaredMagnitude <= 9) {
        continue;
      }
      tauK = 3 / Math.sqrt(squaredMagnitude);
      mK[i2] = alphaK * tauK * deltaK[i2];
      mK[i2 + 1] = betaK * tauK * deltaK[i2];
    }
  }
  function monotoneCompute(points, mK, indexAxis = "x") {
    const valueAxis = getValueAxis(indexAxis);
    const pointsLen = points.length;
    let delta, pointBefore, pointCurrent;
    let pointAfter = getPoint(points, 0);
    for (let i2 = 0; i2 < pointsLen; ++i2) {
      pointBefore = pointCurrent;
      pointCurrent = pointAfter;
      pointAfter = getPoint(points, i2 + 1);
      if (!pointCurrent) {
        continue;
      }
      const iPixel = pointCurrent[indexAxis];
      const vPixel = pointCurrent[valueAxis];
      if (pointBefore) {
        delta = (iPixel - pointBefore[indexAxis]) / 3;
        pointCurrent[`cp1${indexAxis}`] = iPixel - delta;
        pointCurrent[`cp1${valueAxis}`] = vPixel - delta * mK[i2];
      }
      if (pointAfter) {
        delta = (pointAfter[indexAxis] - iPixel) / 3;
        pointCurrent[`cp2${indexAxis}`] = iPixel + delta;
        pointCurrent[`cp2${valueAxis}`] = vPixel + delta * mK[i2];
      }
    }
  }
  function splineCurveMonotone(points, indexAxis = "x") {
    const valueAxis = getValueAxis(indexAxis);
    const pointsLen = points.length;
    const deltaK = Array(pointsLen).fill(0);
    const mK = Array(pointsLen);
    let i2, pointBefore, pointCurrent;
    let pointAfter = getPoint(points, 0);
    for (i2 = 0; i2 < pointsLen; ++i2) {
      pointBefore = pointCurrent;
      pointCurrent = pointAfter;
      pointAfter = getPoint(points, i2 + 1);
      if (!pointCurrent) {
        continue;
      }
      if (pointAfter) {
        const slopeDelta = pointAfter[indexAxis] - pointCurrent[indexAxis];
        deltaK[i2] = slopeDelta !== 0 ? (pointAfter[valueAxis] - pointCurrent[valueAxis]) / slopeDelta : 0;
      }
      mK[i2] = !pointBefore ? deltaK[i2] : !pointAfter ? deltaK[i2 - 1] : sign(deltaK[i2 - 1]) !== sign(deltaK[i2]) ? 0 : (deltaK[i2 - 1] + deltaK[i2]) / 2;
    }
    monotoneAdjust(points, deltaK, mK);
    monotoneCompute(points, mK, indexAxis);
  }
  function capControlPoint(pt, min, max) {
    return Math.max(Math.min(pt, max), min);
  }
  function capBezierPoints(points, area) {
    let i2, ilen, point, inArea, inAreaPrev;
    let inAreaNext = _isPointInArea(points[0], area);
    for (i2 = 0, ilen = points.length; i2 < ilen; ++i2) {
      inAreaPrev = inArea;
      inArea = inAreaNext;
      inAreaNext = i2 < ilen - 1 && _isPointInArea(points[i2 + 1], area);
      if (!inArea) {
        continue;
      }
      point = points[i2];
      if (inAreaPrev) {
        point.cp1x = capControlPoint(point.cp1x, area.left, area.right);
        point.cp1y = capControlPoint(point.cp1y, area.top, area.bottom);
      }
      if (inAreaNext) {
        point.cp2x = capControlPoint(point.cp2x, area.left, area.right);
        point.cp2y = capControlPoint(point.cp2y, area.top, area.bottom);
      }
    }
  }
  function _updateBezierControlPoints(points, options, area, loop, indexAxis) {
    let i2, ilen, point, controlPoints;
    if (options.spanGaps) {
      points = points.filter((pt) => !pt.skip);
    }
    if (options.cubicInterpolationMode === "monotone") {
      splineCurveMonotone(points, indexAxis);
    } else {
      let prev = loop ? points[points.length - 1] : points[0];
      for (i2 = 0, ilen = points.length; i2 < ilen; ++i2) {
        point = points[i2];
        controlPoints = splineCurve(prev, point, points[Math.min(i2 + 1, ilen - (loop ? 0 : 1)) % ilen], options.tension);
        point.cp1x = controlPoints.previous.x;
        point.cp1y = controlPoints.previous.y;
        point.cp2x = controlPoints.next.x;
        point.cp2y = controlPoints.next.y;
        prev = point;
      }
    }
    if (options.capBezierPoints) {
      capBezierPoints(points, area);
    }
  }
  function _isDomSupported() {
    return typeof window !== "undefined" && typeof document !== "undefined";
  }
  function _getParentNode(domNode) {
    let parent = domNode.parentNode;
    if (parent && parent.toString() === "[object ShadowRoot]") {
      parent = parent.host;
    }
    return parent;
  }
  function parseMaxStyle(styleValue, node, parentProperty) {
    let valueInPixels;
    if (typeof styleValue === "string") {
      valueInPixels = parseInt(styleValue, 10);
      if (styleValue.indexOf("%") !== -1) {
        valueInPixels = valueInPixels / 100 * node.parentNode[parentProperty];
      }
    } else {
      valueInPixels = styleValue;
    }
    return valueInPixels;
  }
  function getStyle(el, property) {
    return getComputedStyle(el).getPropertyValue(property);
  }
  function getPositionedStyle(styles, style, suffix) {
    const result = {};
    suffix = suffix ? "-" + suffix : "";
    for (let i2 = 0; i2 < 4; i2++) {
      const pos = positions[i2];
      result[pos] = parseFloat(styles[style + "-" + pos + suffix]) || 0;
    }
    result.width = result.left + result.right;
    result.height = result.top + result.bottom;
    return result;
  }
  function getCanvasPosition(e, canvas) {
    const touches = e.touches;
    const source = touches && touches.length ? touches[0] : e;
    const { offsetX, offsetY } = source;
    let box = false;
    let x, y;
    if (useOffsetPos(offsetX, offsetY, e.target)) {
      x = offsetX;
      y = offsetY;
    } else {
      const rect = canvas.getBoundingClientRect();
      x = source.clientX - rect.left;
      y = source.clientY - rect.top;
      box = true;
    }
    return {
      x,
      y,
      box
    };
  }
  function getRelativePosition(event, chart) {
    if ("native" in event) {
      return event;
    }
    const { canvas, currentDevicePixelRatio } = chart;
    const style = getComputedStyle(canvas);
    const borderBox = style.boxSizing === "border-box";
    const paddings = getPositionedStyle(style, "padding");
    const borders = getPositionedStyle(style, "border", "width");
    const { x, y, box } = getCanvasPosition(event, canvas);
    const xOffset = paddings.left + (box && borders.left);
    const yOffset = paddings.top + (box && borders.top);
    let { width, height } = chart;
    if (borderBox) {
      width -= paddings.width + borders.width;
      height -= paddings.height + borders.height;
    }
    return {
      x: Math.round((x - xOffset) / width * canvas.width / currentDevicePixelRatio),
      y: Math.round((y - yOffset) / height * canvas.height / currentDevicePixelRatio)
    };
  }
  function getContainerSize(canvas, width, height) {
    let maxWidth, maxHeight;
    if (width === void 0 || height === void 0) {
      const container = canvas && _getParentNode(canvas);
      if (!container) {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
      } else {
        const rect = container.getBoundingClientRect();
        const containerStyle = getComputedStyle(container);
        const containerBorder = getPositionedStyle(containerStyle, "border", "width");
        const containerPadding = getPositionedStyle(containerStyle, "padding");
        width = rect.width - containerPadding.width - containerBorder.width;
        height = rect.height - containerPadding.height - containerBorder.height;
        maxWidth = parseMaxStyle(containerStyle.maxWidth, container, "clientWidth");
        maxHeight = parseMaxStyle(containerStyle.maxHeight, container, "clientHeight");
      }
    }
    return {
      width,
      height,
      maxWidth: maxWidth || INFINITY,
      maxHeight: maxHeight || INFINITY
    };
  }
  function getContainerHeightFor(canvas, height) {
    const container = _getParentNode(canvas);
    const canvasStyle = canvas.style;
    if (!container || !canvasStyle) {
      return void 0;
    }
    const previousHeight = canvasStyle.height;
    canvasStyle.height = `${height}px`;
    const style = getComputedStyle(container);
    let containerHeight = parseFloat(style.height);
    if (style.boxSizing === "border-box") {
      containerHeight -= getPositionedStyle(style, "padding").height + getPositionedStyle(style, "border", "width").height;
    }
    canvasStyle.height = previousHeight;
    return isNaN(containerHeight) ? void 0 : containerHeight;
  }
  function getMaximumSize(canvas, bbWidth, bbHeight, aspectRatio) {
    const style = getComputedStyle(canvas);
    const margins = getPositionedStyle(style, "margin");
    const maxWidth = parseMaxStyle(style.maxWidth, canvas, "clientWidth") || INFINITY;
    const maxHeight = parseMaxStyle(style.maxHeight, canvas, "clientHeight") || INFINITY;
    const containerSize = getContainerSize(canvas, bbWidth, bbHeight);
    let { width, height } = containerSize;
    if (style.boxSizing === "content-box") {
      const borders = getPositionedStyle(style, "border", "width");
      const paddings = getPositionedStyle(style, "padding");
      width -= paddings.width + borders.width;
      height -= paddings.height + borders.height;
    }
    width = Math.max(0, width - margins.width);
    height = Math.max(0, aspectRatio ? width / aspectRatio : height - margins.height);
    width = round1(Math.min(width, maxWidth, containerSize.maxWidth));
    height = round1(Math.min(height, maxHeight, containerSize.maxHeight));
    if (width && !height) {
      height = round1(width / 2);
    }
    const maintainHeight = bbWidth !== void 0 || bbHeight !== void 0;
    if (maintainHeight && aspectRatio && containerSize.height && height > containerSize.height) {
      const available = getContainerHeightFor(canvas, height);
      if (available === void 0) {
        height = containerSize.height;
        width = round1(Math.floor(height * aspectRatio));
      } else if (available < height - 0.5) {
        height = round1(available);
        width = round1(Math.floor(height * aspectRatio));
      }
    }
    return {
      width,
      height
    };
  }
  function retinaScale(chart, forceRatio, forceStyle) {
    const pixelRatio = forceRatio || 1;
    const deviceHeight = round1(chart.height * pixelRatio);
    const deviceWidth = round1(chart.width * pixelRatio);
    chart.height = round1(chart.height);
    chart.width = round1(chart.width);
    const canvas = chart.canvas;
    if (canvas.style && (forceStyle || !canvas.style.height && !canvas.style.width)) {
      canvas.style.height = `${chart.height}px`;
      canvas.style.width = `${chart.width}px`;
    }
    const canvasHeight = Math.floor(deviceHeight);
    const canvasWidth = Math.floor(deviceWidth);
    if (chart.currentDevicePixelRatio !== pixelRatio || canvas.height !== canvasHeight || canvas.width !== canvasWidth) {
      chart.currentDevicePixelRatio = pixelRatio;
      canvas.height = canvasHeight;
      canvas.width = canvasWidth;
      chart.ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      return true;
    }
    return false;
  }
  function readUsedSize(element, property) {
    const value = getStyle(element, property);
    const matches = value && value.match(/^(\d+)(\.\d+)?px$/);
    return matches ? +matches[1] : void 0;
  }
  function throttled(fn, thisArg) {
    let argsToUse = [];
    let ticking = false;
    return function(...args) {
      argsToUse = args;
      if (!ticking) {
        ticking = true;
        requestAnimFrame.call(window, () => {
          ticking = false;
          fn.apply(thisArg, argsToUse);
        });
      }
    };
  }
  function debounce(fn, delay) {
    let timeout;
    return function(...args) {
      if (delay) {
        clearTimeout(timeout);
        timeout = setTimeout(fn, delay, ...args);
      } else {
        fn.apply(this, args);
      }
      return delay;
    };
  }
  function _getStartAndCountOfVisiblePoints(meta, points, animationsDisabled) {
    const pointCount = points.length;
    let start = 0;
    let count = pointCount;
    if (meta._sorted) {
      const { iScale, vScale, _parsed } = meta;
      const spanGaps = meta.dataset ? meta.dataset.options ? meta.dataset.options.spanGaps : null : null;
      const axis = iScale.axis;
      const { min, max, minDefined, maxDefined } = iScale.getUserBounds();
      if (minDefined) {
        start = Math.min(
          // @ts-expect-error Need to type _parsed
          _lookupByKey(_parsed, axis, min).lo,
          // @ts-expect-error Need to fix types on _lookupByKey
          animationsDisabled ? pointCount : _lookupByKey(points, axis, iScale.getPixelForValue(min)).lo
        );
        if (spanGaps) {
          const distanceToDefinedLo = _parsed.slice(0, start + 1).reverse().findIndex((point) => !isNullOrUndef(point[vScale.axis]));
          start -= Math.max(0, distanceToDefinedLo);
        }
        start = _limitValue(start, 0, pointCount - 1);
      }
      if (maxDefined) {
        let end = Math.max(
          // @ts-expect-error Need to type _parsed
          _lookupByKey(_parsed, iScale.axis, max, true).hi + 1,
          // @ts-expect-error Need to fix types on _lookupByKey
          animationsDisabled ? 0 : _lookupByKey(points, axis, iScale.getPixelForValue(max), true).hi + 1
        );
        if (spanGaps) {
          const distanceToDefinedHi = _parsed.slice(end - 1).findIndex((point) => !isNullOrUndef(point[vScale.axis]));
          end += Math.max(0, distanceToDefinedHi);
        }
        count = _limitValue(end, start, pointCount) - start;
      } else {
        count = pointCount - start;
      }
    }
    return {
      start,
      count
    };
  }
  function _scaleRangesChanged(meta) {
    const { xScale, yScale, _scaleRanges } = meta;
    const newRanges = {
      xmin: xScale.min,
      xmax: xScale.max,
      ymin: yScale.min,
      ymax: yScale.max
    };
    if (!_scaleRanges) {
      meta._scaleRanges = newRanges;
      return true;
    }
    const changed = _scaleRanges.xmin !== xScale.min || _scaleRanges.xmax !== xScale.max || _scaleRanges.ymin !== yScale.min || _scaleRanges.ymax !== yScale.max;
    Object.assign(_scaleRanges, newRanges);
    return changed;
  }
  function _pointInLine(p1, p2, t, mode) {
    return {
      x: p1.x + t * (p2.x - p1.x),
      y: p1.y + t * (p2.y - p1.y)
    };
  }
  function _steppedInterpolation(p1, p2, t, mode) {
    return {
      x: p1.x + t * (p2.x - p1.x),
      y: mode === "middle" ? t < 0.5 ? p1.y : p2.y : mode === "after" ? t < 1 ? p1.y : p2.y : t > 0 ? p2.y : p1.y
    };
  }
  function _bezierInterpolation(p1, p2, t, mode) {
    const cp1 = {
      x: p1.cp2x,
      y: p1.cp2y
    };
    const cp2 = {
      x: p2.cp1x,
      y: p2.cp1y
    };
    const a = _pointInLine(p1, cp1, t);
    const b = _pointInLine(cp1, cp2, t);
    const c = _pointInLine(cp2, p2, t);
    const d = _pointInLine(a, b, t);
    const e = _pointInLine(b, c, t);
    return _pointInLine(d, e, t);
  }
  function getNumberFormat(locale, options) {
    options = options || {};
    const cacheKey = locale + JSON.stringify(options);
    let formatter = intlCache.get(cacheKey);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale, options);
      intlCache.set(cacheKey, formatter);
    }
    return formatter;
  }
  function formatNumber(num, locale, options) {
    return getNumberFormat(locale, options).format(num);
  }
  function applyAnimationsDefaults(defaults2) {
    defaults2.set("animation", {
      delay: void 0,
      duration: 1e3,
      easing: "easeOutQuart",
      fn: void 0,
      from: void 0,
      loop: void 0,
      to: void 0,
      type: void 0
    });
    defaults2.describe("animation", {
      _fallback: false,
      _indexable: false,
      _scriptable: (name) => name !== "onProgress" && name !== "onComplete" && name !== "fn"
    });
    defaults2.set("animations", {
      colors: {
        type: "color",
        properties: colors
      },
      numbers: {
        type: "number",
        properties: numbers
      }
    });
    defaults2.describe("animations", {
      _fallback: "animation"
    });
    defaults2.set("transitions", {
      active: {
        animation: {
          duration: 400
        }
      },
      resize: {
        animation: {
          duration: 0
        }
      },
      show: {
        animations: {
          colors: {
            from: "transparent"
          },
          visible: {
            type: "boolean",
            duration: 0
          }
        }
      },
      hide: {
        animations: {
          colors: {
            to: "transparent"
          },
          visible: {
            type: "boolean",
            easing: "linear",
            fn: (v) => v | 0
          }
        }
      }
    });
  }
  function applyLayoutsDefaults(defaults2) {
    defaults2.set("layout", {
      autoPadding: true,
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      }
    });
  }
  function applyNumberFormat(options, format) {
    Object.assign(options, format);
    if (options.minimumFractionDigits > options.maximumFractionDigits) {
      if (format.minimumFractionDigits === void 0) {
        options.minimumFractionDigits = options.maximumFractionDigits;
      } else if (format.maximumFractionDigits === void 0) {
        options.maximumFractionDigits = options.minimumFractionDigits;
      }
    }
    return options;
  }
  function calculateDelta(tickValue, ticks) {
    let delta = ticks.length > 3 ? ticks[2].value - ticks[1].value : ticks[1].value - ticks[0].value;
    if (Math.abs(delta) >= 1 && tickValue !== Math.floor(tickValue)) {
      delta = tickValue - Math.floor(tickValue);
    }
    return delta;
  }
  function applyScaleDefaults(defaults2) {
    defaults2.set("scale", {
      display: true,
      offset: false,
      reverse: false,
      beginAtZero: false,
      bounds: "ticks",
      clip: true,
      grace: 0,
      grid: {
        display: true,
        lineWidth: 1,
        drawOnChartArea: true,
        drawTicks: true,
        tickLength: 8,
        tickWidth: (_ctx, options) => options.lineWidth,
        tickColor: (_ctx, options) => options.color,
        offset: false
      },
      border: {
        display: true,
        dash: [],
        dashOffset: 0,
        width: 1
      },
      title: {
        display: false,
        text: "",
        padding: {
          top: 4,
          bottom: 4
        }
      },
      ticks: {
        minRotation: 0,
        maxRotation: 50,
        mirror: false,
        textStrokeWidth: 0,
        textStrokeColor: "",
        padding: 3,
        display: true,
        autoSkip: true,
        autoSkipPadding: 3,
        labelOffset: 0,
        callback: Ticks.formatters.values,
        minor: {},
        major: {},
        align: "center",
        crossAlign: "near",
        showLabelBackdrop: false,
        backdropColor: "rgba(255, 255, 255, 0.75)",
        backdropPadding: 2
      }
    });
    defaults2.route("scale.ticks", "color", "", "color");
    defaults2.route("scale.grid", "color", "", "borderColor");
    defaults2.route("scale.border", "color", "", "borderColor");
    defaults2.route("scale.title", "color", "", "color");
    defaults2.describe("scale", {
      _fallback: false,
      _scriptable: (name) => !name.startsWith("before") && !name.startsWith("after") && name !== "callback" && name !== "parser",
      _indexable: (name) => name !== "borderDash" && name !== "tickBorderDash" && name !== "dash"
    });
    defaults2.describe("scales", {
      _fallback: "scale"
    });
    defaults2.describe("scale.ticks", {
      _scriptable: (name) => name !== "backdropPadding" && name !== "callback",
      _indexable: (name) => name !== "backdropPadding"
    });
  }
  function getScope(node, key) {
    if (!key) {
      return node;
    }
    const keys = key.split(".");
    for (let i2 = 0, n = keys.length; i2 < n; ++i2) {
      const k = keys[i2];
      node = node[k] || (node[k] = /* @__PURE__ */ Object.create(null));
    }
    return node;
  }
  function set(root, scope, values) {
    if (typeof scope === "string") {
      return merge(getScope(root, scope), values);
    }
    return merge(getScope(root, ""), scope);
  }
  function toLineHeight(value, size) {
    const matches = ("" + value).match(LINE_HEIGHT);
    if (!matches || matches[1] === "normal") {
      return size * 1.2;
    }
    value = +matches[2];
    switch (matches[3]) {
      case "px":
        return value;
      case "%":
        value /= 100;
        break;
    }
    return size * value;
  }
  function _readValueToProps(value, props) {
    const ret = {};
    const objProps = isObject(props);
    const keys = objProps ? Object.keys(props) : props;
    const read = isObject(value) ? objProps ? (prop) => valueOrDefault(value[prop], value[props[prop]]) : (prop) => value[prop] : () => value;
    for (const prop of keys) {
      ret[prop] = numberOrZero(read(prop));
    }
    return ret;
  }
  function toTRBL(value) {
    return _readValueToProps(value, {
      top: "y",
      right: "x",
      bottom: "y",
      left: "x"
    });
  }
  function toTRBLCorners(value) {
    return _readValueToProps(value, [
      "topLeft",
      "topRight",
      "bottomLeft",
      "bottomRight"
    ]);
  }
  function toPadding(value) {
    const obj = toTRBL(value);
    obj.width = obj.left + obj.right;
    obj.height = obj.top + obj.bottom;
    return obj;
  }
  function toFont(options, fallback) {
    options = options || {};
    fallback = fallback || defaults.font;
    let size = valueOrDefault(options.size, fallback.size);
    if (typeof size === "string") {
      size = parseInt(size, 10);
    }
    let style = valueOrDefault(options.style, fallback.style);
    if (style && !("" + style).match(FONT_STYLE)) {
      console.warn('Invalid font style specified: "' + style + '"');
      style = void 0;
    }
    const font = {
      family: valueOrDefault(options.family, fallback.family),
      lineHeight: toLineHeight(valueOrDefault(options.lineHeight, fallback.lineHeight), size),
      size,
      style,
      weight: valueOrDefault(options.weight, fallback.weight),
      string: ""
    };
    font.string = toFontString(font);
    return font;
  }
  function resolve(inputs, context, index2, info) {
    let cacheable = true;
    let i2, ilen, value;
    for (i2 = 0, ilen = inputs.length; i2 < ilen; ++i2) {
      value = inputs[i2];
      if (value === void 0) {
        continue;
      }
      if (context !== void 0 && typeof value === "function") {
        value = value(context);
        cacheable = false;
      }
      if (index2 !== void 0 && isArray(value)) {
        value = value[index2 % value.length];
        cacheable = false;
      }
      if (value !== void 0) {
        if (info && !cacheable) {
          info.cacheable = false;
        }
        return value;
      }
    }
  }
  function _addGrace(minmax, grace, beginAtZero) {
    const { min, max } = minmax;
    const change = toDimension(grace, (max - min) / 2);
    const keepZero = (value, add) => beginAtZero && value === 0 ? 0 : value + add;
    return {
      min: keepZero(min, -Math.abs(change)),
      max: keepZero(max, change)
    };
  }
  function createContext(parentContext, context) {
    return Object.assign(Object.create(parentContext), context);
  }
  function getRtlAdapter(rtl, rectX, width) {
    return rtl ? getRightToLeftAdapter(rectX, width) : getLeftToRightAdapter();
  }
  function overrideTextDirection(ctx, direction) {
    let style, original;
    if (direction === "ltr" || direction === "rtl") {
      style = ctx.canvas.style;
      original = [
        style.getPropertyValue("direction"),
        style.getPropertyPriority("direction")
      ];
      style.setProperty("direction", direction, "important");
      ctx.prevTextDirection = original;
    }
  }
  function restoreTextDirection(ctx, original) {
    if (original !== void 0) {
      delete ctx.prevTextDirection;
      ctx.canvas.style.setProperty("direction", original[0], original[1]);
    }
  }
  function propertyFn(property) {
    if (property === "angle") {
      return {
        between: _angleBetween,
        compare: _angleDiff,
        normalize: _normalizeAngle
      };
    }
    return {
      between: _isBetween,
      compare: (a, b) => a - b,
      normalize: (x) => x
    };
  }
  function normalizeSegment({ start, end, count, loop, style }) {
    return {
      start: start % count,
      end: end % count,
      loop: loop && (end - start + 1) % count === 0,
      style
    };
  }
  function getSegment(segment, points, bounds) {
    const { property, start: startBound, end: endBound } = bounds;
    const { between, normalize } = propertyFn(property);
    const count = points.length;
    let { start, end, loop } = segment;
    let i2, ilen;
    if (loop) {
      start += count;
      end += count;
      for (i2 = 0, ilen = count; i2 < ilen; ++i2) {
        if (!between(normalize(points[start % count][property]), startBound, endBound)) {
          break;
        }
        start--;
        end--;
      }
      start %= count;
      end %= count;
    }
    if (end < start) {
      end += count;
    }
    return {
      start,
      end,
      loop,
      style: segment.style
    };
  }
  function _boundSegment(segment, points, bounds) {
    if (!bounds) {
      return [
        segment
      ];
    }
    const { property, start: startBound, end: endBound } = bounds;
    const count = points.length;
    const { compare, between, normalize } = propertyFn(property);
    const { start, end, loop, style } = getSegment(segment, points, bounds);
    const result = [];
    let inside = false;
    let subStart = null;
    let value, point, prevValue;
    const startIsBefore = () => between(startBound, prevValue, value) && compare(startBound, prevValue) !== 0;
    const endIsBefore = () => compare(endBound, value) === 0 || between(endBound, prevValue, value);
    const shouldStart = () => inside || startIsBefore();
    const shouldStop = () => !inside || endIsBefore();
    for (let i2 = start, prev = start; i2 <= end; ++i2) {
      point = points[i2 % count];
      if (point.skip) {
        continue;
      }
      value = normalize(point[property]);
      if (value === prevValue) {
        continue;
      }
      inside = between(value, startBound, endBound);
      if (subStart === null && shouldStart()) {
        subStart = compare(value, startBound) === 0 ? i2 : prev;
      }
      if (subStart !== null && shouldStop()) {
        result.push(normalizeSegment({
          start: subStart,
          end: i2,
          loop,
          count,
          style
        }));
        subStart = null;
      }
      prev = i2;
      prevValue = value;
    }
    if (subStart !== null) {
      result.push(normalizeSegment({
        start: subStart,
        end,
        loop,
        count,
        style
      }));
    }
    return result;
  }
  function _boundSegments(line, bounds) {
    const result = [];
    const segments = line.segments;
    for (let i2 = 0; i2 < segments.length; i2++) {
      const sub = _boundSegment(segments[i2], line.points, bounds);
      if (sub.length) {
        result.push(...sub);
      }
    }
    return result;
  }
  function findStartAndEnd(points, count, loop, spanGaps) {
    let start = 0;
    let end = count - 1;
    if (loop && !spanGaps) {
      while (start < count && !points[start].skip) {
        start++;
      }
    }
    while (start < count && points[start].skip) {
      start++;
    }
    start %= count;
    if (loop) {
      end += start;
    }
    while (end > start && points[end % count].skip) {
      end--;
    }
    end %= count;
    return {
      start,
      end
    };
  }
  function solidSegments(points, start, max, loop) {
    const count = points.length;
    const result = [];
    let last = start;
    let prev = points[start];
    let end;
    for (end = start + 1; end <= max; ++end) {
      const cur = points[end % count];
      if (cur.skip || cur.stop) {
        if (!prev.skip) {
          loop = false;
          result.push({
            start: start % count,
            end: (end - 1) % count,
            loop
          });
          start = last = cur.stop ? end : null;
        }
      } else {
        last = end;
        if (prev.skip) {
          start = end;
        }
      }
      prev = cur;
    }
    if (last !== null) {
      result.push({
        start: start % count,
        end: last % count,
        loop
      });
    }
    return result;
  }
  function _computeSegments(line, segmentOptions) {
    const points = line.points;
    const spanGaps = line.options.spanGaps;
    const count = points.length;
    if (!count) {
      return [];
    }
    const loop = !!line._loop;
    const { start, end } = findStartAndEnd(points, count, loop, spanGaps);
    if (spanGaps === true) {
      return splitByStyles(line, [
        {
          start,
          end,
          loop
        }
      ], points, segmentOptions);
    }
    const max = end < start ? end + count : end;
    const completeLoop = !!line._fullLoop && start === 0 && end === count - 1;
    return splitByStyles(line, solidSegments(points, start, max, completeLoop), points, segmentOptions);
  }
  function splitByStyles(line, segments, points, segmentOptions) {
    if (!segmentOptions || !segmentOptions.setContext || !points) {
      return segments;
    }
    return doSplitByStyles(line, segments, points, segmentOptions);
  }
  function doSplitByStyles(line, segments, points, segmentOptions) {
    const chartContext = line._chart.getContext();
    const baseStyle = readStyle(line.options);
    const { _datasetIndex: datasetIndex, options: { spanGaps } } = line;
    const count = points.length;
    const result = [];
    let prevStyle = baseStyle;
    let start = segments[0].start;
    let i2 = start;
    function addStyle(s, e, l, st) {
      const dir = spanGaps ? -1 : 1;
      if (s === e) {
        return;
      }
      s += count;
      while (points[s % count].skip) {
        s -= dir;
      }
      while (points[e % count].skip) {
        e += dir;
      }
      if (s % count !== e % count) {
        result.push({
          start: s % count,
          end: e % count,
          loop: l,
          style: st
        });
        prevStyle = st;
        start = e % count;
      }
    }
    for (const segment of segments) {
      start = spanGaps ? start : segment.start;
      let prev = points[start % count];
      let style;
      for (i2 = start + 1; i2 <= segment.end; i2++) {
        const pt = points[i2 % count];
        style = readStyle(segmentOptions.setContext(createContext(chartContext, {
          type: "segment",
          p0: prev,
          p1: pt,
          p0DataIndex: (i2 - 1) % count,
          p1DataIndex: i2 % count,
          datasetIndex
        })));
        if (styleChanged(style, prevStyle)) {
          addStyle(start, i2 - 1, segment.loop, prevStyle);
        }
        prev = pt;
        prevStyle = style;
      }
      if (start < i2 - 1) {
        addStyle(start, i2 - 1, segment.loop, prevStyle);
      }
    }
    return result;
  }
  function readStyle(options) {
    return {
      backgroundColor: options.backgroundColor,
      borderCapStyle: options.borderCapStyle,
      borderDash: options.borderDash,
      borderDashOffset: options.borderDashOffset,
      borderJoinStyle: options.borderJoinStyle,
      borderWidth: options.borderWidth,
      borderColor: options.borderColor
    };
  }
  function styleChanged(style, prevStyle) {
    if (!prevStyle) {
      return false;
    }
    const cache = [];
    const replacer = function(key, value) {
      if (!isPatternOrGradient(value)) {
        return value;
      }
      if (!cache.includes(value)) {
        cache.push(value);
      }
      return cache.indexOf(value);
    };
    return JSON.stringify(style, replacer) !== JSON.stringify(prevStyle, replacer);
  }
  function getSizeForArea(scale, chartArea, field) {
    return scale.options.clip ? scale[field] : chartArea[field];
  }
  function getDatasetArea(meta, chartArea) {
    const { xScale, yScale } = meta;
    if (xScale && yScale) {
      return {
        left: getSizeForArea(xScale, chartArea, "left"),
        right: getSizeForArea(xScale, chartArea, "right"),
        top: getSizeForArea(yScale, chartArea, "top"),
        bottom: getSizeForArea(yScale, chartArea, "bottom")
      };
    }
    return chartArea;
  }
  function getDatasetClipArea(chart, meta) {
    const clip = meta._clip;
    if (clip.disabled) {
      return false;
    }
    const area = getDatasetArea(meta, chart.chartArea);
    return {
      left: clip.left === false ? 0 : area.left - (clip.left === true ? 0 : clip.left),
      right: clip.right === false ? chart.width : area.right + (clip.right === true ? 0 : clip.right),
      top: clip.top === false ? 0 : area.top - (clip.top === true ? 0 : clip.top),
      bottom: clip.bottom === false ? chart.height : area.bottom + (clip.bottom === true ? 0 : clip.bottom)
    };
  }
  var uid, toPercentage, toDimension, keyResolvers, defined, isFunction, setsEqual, PI, TAU, PITAU, INFINITY, RAD_PER_DEG, HALF_PI, QUARTER_PI, TWO_THIRDS_PI, log10, sign, _lookupByKey, _rlookupByKey, arrayEvents, readKey, needsSubResolver, getScope$1, EPSILON, getPoint, getValueAxis, getComputedStyle, positions, useOffsetPos, round1, supportsEventListenerOptions, atEdge, elasticIn, elasticOut, effects, requestAnimFrame, _toLeftRightCenter, _alignStartEnd, _textX, intlCache, numbers, colors, formatters, Ticks, overrides, descriptors, Defaults, defaults, LINE_HEIGHT, FONT_STYLE, numberOrZero, getRightToLeftAdapter, getLeftToRightAdapter;
  var init_helpers_dataset = __esm({
    "node_modules/chart.js/dist/chunks/helpers.dataset.js"() {
      init_color_esm();
      uid = /* @__PURE__ */ (() => {
        let id = 0;
        return () => id++;
      })();
      toPercentage = (value, dimension) => typeof value === "string" && value.endsWith("%") ? parseFloat(value) / 100 : +value / dimension;
      toDimension = (value, dimension) => typeof value === "string" && value.endsWith("%") ? parseFloat(value) / 100 * dimension : +value;
      keyResolvers = /* @__PURE__ */ Object.create(null);
      keyResolvers[""] = (v) => v;
      keyResolvers.x = (o) => o.x;
      keyResolvers.y = (o) => o.y;
      defined = (value) => typeof value !== "undefined";
      isFunction = (value) => typeof value === "function";
      setsEqual = (a, b) => {
        if (a.size !== b.size) {
          return false;
        }
        for (const item of a) {
          if (!b.has(item)) {
            return false;
          }
        }
        return true;
      };
      PI = Math.PI;
      TAU = 2 * PI;
      PITAU = TAU + PI;
      INFINITY = Number.POSITIVE_INFINITY;
      RAD_PER_DEG = PI / 180;
      HALF_PI = PI / 2;
      QUARTER_PI = PI / 4;
      TWO_THIRDS_PI = PI * 2 / 3;
      log10 = Math.log10;
      sign = Math.sign;
      _lookupByKey = (table, key, value, last) => _lookup(table, value, last ? (index2) => {
        const ti = table[index2][key];
        return ti < value || ti === value && table[index2 + 1][key] === value;
      } : (index2) => table[index2][key] < value);
      _rlookupByKey = (table, key, value) => _lookup(table, value, (index2) => table[index2][key] >= value);
      arrayEvents = [
        "push",
        "pop",
        "shift",
        "splice",
        "unshift"
      ];
      readKey = (prefix, name) => prefix ? prefix + _capitalize(name) : name;
      needsSubResolver = (prop, value) => isObject(value) && prop !== "adapters" && (Object.getPrototypeOf(value) === null || value.constructor === Object);
      getScope$1 = (key, parent) => key === true ? parent : typeof key === "string" ? resolveObjectKey(parent, key) : void 0;
      EPSILON = Number.EPSILON || 1e-14;
      getPoint = (points, i2) => i2 < points.length && !points[i2].skip && points[i2];
      getValueAxis = (indexAxis) => indexAxis === "x" ? "y" : "x";
      getComputedStyle = (element) => element.ownerDocument.defaultView.getComputedStyle(element, null);
      positions = [
        "top",
        "right",
        "bottom",
        "left"
      ];
      useOffsetPos = (x, y, target) => (x > 0 || y > 0) && (!target || !target.shadowRoot);
      round1 = (v) => Math.round(v * 10) / 10;
      supportsEventListenerOptions = (function() {
        let passiveSupported = false;
        try {
          const options = {
            get passive() {
              passiveSupported = true;
              return false;
            }
          };
          if (_isDomSupported()) {
            window.addEventListener("test", null, options);
            window.removeEventListener("test", null, options);
          }
        } catch (e) {
        }
        return passiveSupported;
      })();
      atEdge = (t) => t === 0 || t === 1;
      elasticIn = (t, s, p) => -(Math.pow(2, 10 * (t -= 1)) * Math.sin((t - s) * TAU / p));
      elasticOut = (t, s, p) => Math.pow(2, -10 * t) * Math.sin((t - s) * TAU / p) + 1;
      effects = {
        linear: (t) => t,
        easeInQuad: (t) => t * t,
        easeOutQuad: (t) => -t * (t - 2),
        easeInOutQuad: (t) => (t /= 0.5) < 1 ? 0.5 * t * t : -0.5 * (--t * (t - 2) - 1),
        easeInCubic: (t) => t * t * t,
        easeOutCubic: (t) => (t -= 1) * t * t + 1,
        easeInOutCubic: (t) => (t /= 0.5) < 1 ? 0.5 * t * t * t : 0.5 * ((t -= 2) * t * t + 2),
        easeInQuart: (t) => t * t * t * t,
        easeOutQuart: (t) => -((t -= 1) * t * t * t - 1),
        easeInOutQuart: (t) => (t /= 0.5) < 1 ? 0.5 * t * t * t * t : -0.5 * ((t -= 2) * t * t * t - 2),
        easeInQuint: (t) => t * t * t * t * t,
        easeOutQuint: (t) => (t -= 1) * t * t * t * t + 1,
        easeInOutQuint: (t) => (t /= 0.5) < 1 ? 0.5 * t * t * t * t * t : 0.5 * ((t -= 2) * t * t * t * t + 2),
        easeInSine: (t) => -Math.cos(t * HALF_PI) + 1,
        easeOutSine: (t) => Math.sin(t * HALF_PI),
        easeInOutSine: (t) => -0.5 * (Math.cos(PI * t) - 1),
        easeInExpo: (t) => t === 0 ? 0 : Math.pow(2, 10 * (t - 1)),
        easeOutExpo: (t) => t === 1 ? 1 : -Math.pow(2, -10 * t) + 1,
        easeInOutExpo: (t) => atEdge(t) ? t : t < 0.5 ? 0.5 * Math.pow(2, 10 * (t * 2 - 1)) : 0.5 * (-Math.pow(2, -10 * (t * 2 - 1)) + 2),
        easeInCirc: (t) => t >= 1 ? t : -(Math.sqrt(1 - t * t) - 1),
        easeOutCirc: (t) => Math.sqrt(1 - (t -= 1) * t),
        easeInOutCirc: (t) => (t /= 0.5) < 1 ? -0.5 * (Math.sqrt(1 - t * t) - 1) : 0.5 * (Math.sqrt(1 - (t -= 2) * t) + 1),
        easeInElastic: (t) => atEdge(t) ? t : elasticIn(t, 0.075, 0.3),
        easeOutElastic: (t) => atEdge(t) ? t : elasticOut(t, 0.075, 0.3),
        easeInOutElastic(t) {
          const s = 0.1125;
          const p = 0.45;
          return atEdge(t) ? t : t < 0.5 ? 0.5 * elasticIn(t * 2, s, p) : 0.5 + 0.5 * elasticOut(t * 2 - 1, s, p);
        },
        easeInBack(t) {
          const s = 1.70158;
          return t * t * ((s + 1) * t - s);
        },
        easeOutBack(t) {
          const s = 1.70158;
          return (t -= 1) * t * ((s + 1) * t + s) + 1;
        },
        easeInOutBack(t) {
          let s = 1.70158;
          if ((t /= 0.5) < 1) {
            return 0.5 * (t * t * (((s *= 1.525) + 1) * t - s));
          }
          return 0.5 * ((t -= 2) * t * (((s *= 1.525) + 1) * t + s) + 2);
        },
        easeInBounce: (t) => 1 - effects.easeOutBounce(1 - t),
        easeOutBounce(t) {
          const m = 7.5625;
          const d = 2.75;
          if (t < 1 / d) {
            return m * t * t;
          }
          if (t < 2 / d) {
            return m * (t -= 1.5 / d) * t + 0.75;
          }
          if (t < 2.5 / d) {
            return m * (t -= 2.25 / d) * t + 0.9375;
          }
          return m * (t -= 2.625 / d) * t + 0.984375;
        },
        easeInOutBounce: (t) => t < 0.5 ? effects.easeInBounce(t * 2) * 0.5 : effects.easeOutBounce(t * 2 - 1) * 0.5 + 0.5
      };
      requestAnimFrame = (function() {
        if (typeof window === "undefined") {
          return function(callback2) {
            return callback2();
          };
        }
        return window.requestAnimationFrame;
      })();
      _toLeftRightCenter = (align) => align === "start" ? "left" : align === "end" ? "right" : "center";
      _alignStartEnd = (align, start, end) => align === "start" ? start : align === "end" ? end : (start + end) / 2;
      _textX = (align, left, right, rtl) => {
        const check = rtl ? "left" : "right";
        return align === check ? right : align === "center" ? (left + right) / 2 : left;
      };
      intlCache = /* @__PURE__ */ new Map();
      numbers = [
        "x",
        "y",
        "borderWidth",
        "radius",
        "tension"
      ];
      colors = [
        "color",
        "borderColor",
        "backgroundColor"
      ];
      formatters = {
        values(value) {
          return isArray(value) ? value : "" + value;
        },
        numeric(tickValue, index2, ticks) {
          const locale = this.chart.options.locale;
          if (tickValue === 0) {
            return formatNumber(0, locale, applyNumberFormat({
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            }, this.options.ticks.format));
          }
          let notation;
          let delta = tickValue;
          if (ticks.length > 1) {
            const maxTick = Math.max(Math.abs(ticks[0].value), Math.abs(ticks[ticks.length - 1].value));
            if (maxTick < 1e-4 || maxTick > 1e15) {
              notation = "scientific";
            }
            delta = calculateDelta(tickValue, ticks);
          }
          const logDelta = log10(Math.abs(delta));
          const numDecimal = isNaN(logDelta) ? 1 : Math.max(Math.min(-1 * Math.floor(logDelta), 20), 0);
          const options = {
            notation,
            minimumFractionDigits: numDecimal,
            maximumFractionDigits: numDecimal
          };
          return formatNumber(tickValue, locale, applyNumberFormat(options, this.options.ticks.format));
        },
        logarithmic(tickValue, index2, ticks) {
          if (tickValue === 0) {
            return "0";
          }
          const remain = ticks[index2].significand || tickValue / Math.pow(10, Math.floor(log10(tickValue)));
          if ([
            1,
            2,
            3,
            5,
            10,
            15
          ].includes(remain) || index2 > 0.8 * ticks.length) {
            return formatters.numeric.call(this, tickValue, index2, ticks);
          }
          return "";
        }
      };
      Ticks = {
        formatters
      };
      overrides = /* @__PURE__ */ Object.create(null);
      descriptors = /* @__PURE__ */ Object.create(null);
      Defaults = class {
        constructor(_descriptors2, _appliers) {
          this.animation = void 0;
          this.backgroundColor = "rgba(0,0,0,0.1)";
          this.borderColor = "rgba(0,0,0,0.1)";
          this.color = "#666";
          this.datasets = {};
          this.devicePixelRatio = (context) => context.chart.platform.getDevicePixelRatio();
          this.elements = {};
          this.events = [
            "mousemove",
            "mouseout",
            "click",
            "touchstart",
            "touchmove"
          ];
          this.font = {
            family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
            size: 12,
            style: "normal",
            lineHeight: 1.2,
            weight: null
          };
          this.hover = {};
          this.hoverBackgroundColor = (ctx, options) => getHoverColor(options.backgroundColor);
          this.hoverBorderColor = (ctx, options) => getHoverColor(options.borderColor);
          this.hoverColor = (ctx, options) => getHoverColor(options.color);
          this.indexAxis = "x";
          this.interaction = {
            mode: "nearest",
            intersect: true,
            includeInvisible: false
          };
          this.maintainAspectRatio = true;
          this.onHover = null;
          this.onClick = null;
          this.parsing = true;
          this.plugins = {};
          this.responsive = true;
          this.scale = void 0;
          this.scales = {};
          this.showLine = true;
          this.drawActiveElementsOnTop = true;
          this.describe(_descriptors2);
          this.apply(_appliers);
        }
        set(scope, values) {
          return set(this, scope, values);
        }
        get(scope) {
          return getScope(this, scope);
        }
        describe(scope, values) {
          return set(descriptors, scope, values);
        }
        override(scope, values) {
          return set(overrides, scope, values);
        }
        route(scope, name, targetScope, targetName) {
          const scopeObject = getScope(this, scope);
          const targetScopeObject = getScope(this, targetScope);
          const privateName = "_" + name;
          Object.defineProperties(scopeObject, {
            [privateName]: {
              value: scopeObject[name],
              writable: true
            },
            [name]: {
              enumerable: true,
              get() {
                const local = this[privateName];
                const target = targetScopeObject[targetName];
                if (isObject(local)) {
                  return Object.assign({}, target, local);
                }
                return valueOrDefault(local, target);
              },
              set(value) {
                this[privateName] = value;
              }
            }
          });
        }
        apply(appliers) {
          appliers.forEach((apply) => apply(this));
        }
      };
      defaults = /* @__PURE__ */ new Defaults({
        _scriptable: (name) => !name.startsWith("on"),
        _indexable: (name) => name !== "events",
        hover: {
          _fallback: "interaction"
        },
        interaction: {
          _scriptable: false,
          _indexable: false
        }
      }, [
        applyAnimationsDefaults,
        applyLayoutsDefaults,
        applyScaleDefaults
      ]);
      LINE_HEIGHT = /^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/;
      FONT_STYLE = /^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;
      numberOrZero = (v) => +v || 0;
      getRightToLeftAdapter = function(rectX, width) {
        return {
          x(x) {
            return rectX + rectX + width - x;
          },
          setWidth(w) {
            width = w;
          },
          textAlign(align) {
            if (align === "center") {
              return align;
            }
            return align === "right" ? "left" : "right";
          },
          xPlus(x, value) {
            return x - value;
          },
          leftForLtr(x, itemWidth) {
            return x - itemWidth;
          }
        };
      };
      getLeftToRightAdapter = function() {
        return {
          x(x) {
            return x;
          },
          setWidth(w) {
          },
          textAlign(align) {
            return align;
          },
          xPlus(x, value) {
            return x + value;
          },
          leftForLtr(x, _itemWidth) {
            return x;
          }
        };
      };
    }
  });

  // node_modules/chart.js/dist/chart.js
  function awaitAll(animations, properties) {
    const running = [];
    const keys = Object.keys(properties);
    for (let i2 = 0; i2 < keys.length; i2++) {
      const anim = animations[keys[i2]];
      if (anim && anim.active()) {
        running.push(anim.wait());
      }
    }
    return Promise.all(running);
  }
  function resolveTargetOptions(target, newOptions) {
    if (!newOptions) {
      return;
    }
    let options = target.options;
    if (!options) {
      target.options = newOptions;
      return;
    }
    if (options.$shared) {
      target.options = options = Object.assign({}, options, {
        $shared: false,
        $animations: {}
      });
    }
    return options;
  }
  function scaleClip(scale, allowedOverflow) {
    const opts = scale && scale.options || {};
    const reverse = opts.reverse;
    const min = opts.min === void 0 ? allowedOverflow : 0;
    const max = opts.max === void 0 ? allowedOverflow : 0;
    return {
      start: reverse ? max : min,
      end: reverse ? min : max
    };
  }
  function defaultClip(xScale, yScale, allowedOverflow) {
    if (allowedOverflow === false) {
      return false;
    }
    const x = scaleClip(xScale, allowedOverflow);
    const y = scaleClip(yScale, allowedOverflow);
    return {
      top: y.end,
      right: x.end,
      bottom: y.start,
      left: x.start
    };
  }
  function toClip(value) {
    let t, r, b, l;
    if (isObject(value)) {
      t = value.top;
      r = value.right;
      b = value.bottom;
      l = value.left;
    } else {
      t = r = b = l = value;
    }
    return {
      top: t,
      right: r,
      bottom: b,
      left: l,
      disabled: value === false
    };
  }
  function getSortedDatasetIndices(chart, filterVisible) {
    const keys = [];
    const metasets = chart._getSortedDatasetMetas(filterVisible);
    let i2, ilen;
    for (i2 = 0, ilen = metasets.length; i2 < ilen; ++i2) {
      keys.push(metasets[i2].index);
    }
    return keys;
  }
  function applyStack(stack, value, dsIndex, options = {}) {
    const keys = stack.keys;
    const singleMode = options.mode === "single";
    let i2, ilen, datasetIndex, otherValue;
    if (value === null) {
      return;
    }
    let found = false;
    for (i2 = 0, ilen = keys.length; i2 < ilen; ++i2) {
      datasetIndex = +keys[i2];
      if (datasetIndex === dsIndex) {
        found = true;
        if (options.all) {
          continue;
        }
        break;
      }
      otherValue = stack.values[datasetIndex];
      if (isNumberFinite(otherValue) && (singleMode || value === 0 || sign(value) === sign(otherValue))) {
        value += otherValue;
      }
    }
    if (!found && !options.all) {
      return 0;
    }
    return value;
  }
  function convertObjectDataToArray(data, meta) {
    const { iScale, vScale } = meta;
    const iAxisKey = iScale.axis === "x" ? "x" : "y";
    const vAxisKey = vScale.axis === "x" ? "x" : "y";
    const keys = Object.keys(data);
    const adata = new Array(keys.length);
    let i2, ilen, key;
    for (i2 = 0, ilen = keys.length; i2 < ilen; ++i2) {
      key = keys[i2];
      adata[i2] = {
        [iAxisKey]: key,
        [vAxisKey]: data[key]
      };
    }
    return adata;
  }
  function isStacked(scale, meta) {
    const stacked = scale && scale.options.stacked;
    return stacked || stacked === void 0 && meta.stack !== void 0;
  }
  function getStackKey(indexScale, valueScale, meta) {
    return `${indexScale.id}.${valueScale.id}.${meta.stack || meta.type}`;
  }
  function getUserBounds(scale) {
    const { min, max, minDefined, maxDefined } = scale.getUserBounds();
    return {
      min: minDefined ? min : Number.NEGATIVE_INFINITY,
      max: maxDefined ? max : Number.POSITIVE_INFINITY
    };
  }
  function getOrCreateStack(stacks, stackKey, indexValue) {
    const subStack = stacks[stackKey] || (stacks[stackKey] = {});
    return subStack[indexValue] || (subStack[indexValue] = {});
  }
  function getLastIndexInStack(stack, vScale, positive, type) {
    for (const meta of vScale.getMatchingVisibleMetas(type).reverse()) {
      const value = stack[meta.index];
      if (positive && value > 0 || !positive && value < 0) {
        return meta.index;
      }
    }
    return null;
  }
  function updateStacks(controller, parsed) {
    const { chart, _cachedMeta: meta } = controller;
    const stacks = chart._stacks || (chart._stacks = {});
    const { iScale, vScale, index: datasetIndex } = meta;
    const iAxis = iScale.axis;
    const vAxis = vScale.axis;
    const key = getStackKey(iScale, vScale, meta);
    const ilen = parsed.length;
    let stack;
    for (let i2 = 0; i2 < ilen; ++i2) {
      const item = parsed[i2];
      const { [iAxis]: index2, [vAxis]: value } = item;
      const itemStacks = item._stacks || (item._stacks = {});
      stack = itemStacks[vAxis] = getOrCreateStack(stacks, key, index2);
      stack[datasetIndex] = value;
      stack._top = getLastIndexInStack(stack, vScale, true, meta.type);
      stack._bottom = getLastIndexInStack(stack, vScale, false, meta.type);
      const visualValues = stack._visualValues || (stack._visualValues = {});
      visualValues[datasetIndex] = value;
    }
  }
  function getFirstScaleId(chart, axis) {
    const scales2 = chart.scales;
    return Object.keys(scales2).filter((key) => scales2[key].axis === axis).shift();
  }
  function createDatasetContext(parent, index2) {
    return createContext(parent, {
      active: false,
      dataset: void 0,
      datasetIndex: index2,
      index: index2,
      mode: "default",
      type: "dataset"
    });
  }
  function createDataContext(parent, index2, element) {
    return createContext(parent, {
      active: false,
      dataIndex: index2,
      parsed: void 0,
      raw: void 0,
      element,
      index: index2,
      mode: "default",
      type: "data"
    });
  }
  function clearStacks(meta, items) {
    const datasetIndex = meta.controller.index;
    const axis = meta.vScale && meta.vScale.axis;
    if (!axis) {
      return;
    }
    items = items || meta._parsed;
    for (const parsed of items) {
      const stacks = parsed._stacks;
      if (!stacks || stacks[axis] === void 0 || stacks[axis][datasetIndex] === void 0) {
        continue;
      }
      delete stacks[axis][datasetIndex];
      if (stacks[axis]._visualValues !== void 0 && stacks[axis]._visualValues[datasetIndex] !== void 0) {
        delete stacks[axis]._visualValues[datasetIndex];
      }
    }
  }
  function getAllScaleValues(scale, type) {
    if (!scale._cache.$bar) {
      const visibleMetas = scale.getMatchingVisibleMetas(type);
      let values = [];
      for (let i2 = 0, ilen = visibleMetas.length; i2 < ilen; i2++) {
        values = values.concat(visibleMetas[i2].controller.getAllParsedValues(scale));
      }
      scale._cache.$bar = _arrayUnique(values.sort((a, b) => a - b));
    }
    return scale._cache.$bar;
  }
  function computeMinSampleSize(meta) {
    const scale = meta.iScale;
    const values = getAllScaleValues(scale, meta.type);
    let min = scale._length;
    let i2, ilen, curr, prev;
    const updateMinAndPrev = () => {
      if (curr === 32767 || curr === -32768) {
        return;
      }
      if (defined(prev)) {
        min = Math.min(min, Math.abs(curr - prev) || min);
      }
      prev = curr;
    };
    for (i2 = 0, ilen = values.length; i2 < ilen; ++i2) {
      curr = scale.getPixelForValue(values[i2]);
      updateMinAndPrev();
    }
    prev = void 0;
    for (i2 = 0, ilen = scale.ticks.length; i2 < ilen; ++i2) {
      curr = scale.getPixelForTick(i2);
      updateMinAndPrev();
    }
    return min;
  }
  function computeFitCategoryTraits(index2, ruler, options, stackCount) {
    const thickness = options.barThickness;
    let size, ratio;
    if (isNullOrUndef(thickness)) {
      size = ruler.min * options.categoryPercentage;
      ratio = options.barPercentage;
    } else {
      size = thickness * stackCount;
      ratio = 1;
    }
    return {
      chunk: size / stackCount,
      ratio,
      start: ruler.pixels[index2] - size / 2
    };
  }
  function computeFlexCategoryTraits(index2, ruler, options, stackCount) {
    const pixels = ruler.pixels;
    const curr = pixels[index2];
    let prev = index2 > 0 ? pixels[index2 - 1] : null;
    let next = index2 < pixels.length - 1 ? pixels[index2 + 1] : null;
    const percent = options.categoryPercentage;
    if (prev === null) {
      prev = curr - (next === null ? ruler.end - ruler.start : next - curr);
    }
    if (next === null) {
      next = curr + curr - prev;
    }
    const start = curr - (curr - Math.min(prev, next)) / 2 * percent;
    const size = Math.abs(next - prev) / 2 * percent;
    return {
      chunk: size / stackCount,
      ratio: options.barPercentage,
      start
    };
  }
  function parseFloatBar(entry, item, vScale, i2) {
    const startValue = vScale.parse(entry[0], i2);
    const endValue = vScale.parse(entry[1], i2);
    const min = Math.min(startValue, endValue);
    const max = Math.max(startValue, endValue);
    let barStart = min;
    let barEnd = max;
    if (Math.abs(min) > Math.abs(max)) {
      barStart = max;
      barEnd = min;
    }
    item[vScale.axis] = barEnd;
    item._custom = {
      barStart,
      barEnd,
      start: startValue,
      end: endValue,
      min,
      max
    };
  }
  function parseValue(entry, item, vScale, i2) {
    if (isArray(entry)) {
      parseFloatBar(entry, item, vScale, i2);
    } else {
      item[vScale.axis] = vScale.parse(entry, i2);
    }
    return item;
  }
  function parseArrayOrPrimitive(meta, data, start, count) {
    const iScale = meta.iScale;
    const vScale = meta.vScale;
    const labels = iScale.getLabels();
    const singleScale = iScale === vScale;
    const parsed = [];
    let i2, ilen, item, entry;
    for (i2 = start, ilen = start + count; i2 < ilen; ++i2) {
      entry = data[i2];
      item = {};
      item[iScale.axis] = singleScale || iScale.parse(labels[i2], i2);
      parsed.push(parseValue(entry, item, vScale, i2));
    }
    return parsed;
  }
  function isFloatBar(custom) {
    return custom && custom.barStart !== void 0 && custom.barEnd !== void 0;
  }
  function barSign(size, vScale, actualBase) {
    if (size !== 0) {
      return sign(size);
    }
    return (vScale.isHorizontal() ? 1 : -1) * (vScale.min >= actualBase ? 1 : -1);
  }
  function borderProps(properties) {
    let reverse, start, end, top, bottom;
    if (properties.horizontal) {
      reverse = properties.base > properties.x;
      start = "left";
      end = "right";
    } else {
      reverse = properties.base < properties.y;
      start = "bottom";
      end = "top";
    }
    if (reverse) {
      top = "end";
      bottom = "start";
    } else {
      top = "start";
      bottom = "end";
    }
    return {
      start,
      end,
      reverse,
      top,
      bottom
    };
  }
  function setBorderSkipped(properties, options, stack, index2) {
    let edge = options.borderSkipped;
    const res = {};
    if (!edge) {
      properties.borderSkipped = res;
      return;
    }
    if (edge === true) {
      properties.borderSkipped = {
        top: true,
        right: true,
        bottom: true,
        left: true
      };
      return;
    }
    const { start, end, reverse, top, bottom } = borderProps(properties);
    if (edge === "middle" && stack) {
      properties.enableBorderRadius = true;
      if ((stack._top || 0) === index2) {
        edge = top;
      } else if ((stack._bottom || 0) === index2) {
        edge = bottom;
      } else {
        res[parseEdge(bottom, start, end, reverse)] = true;
        edge = top;
      }
    }
    res[parseEdge(edge, start, end, reverse)] = true;
    properties.borderSkipped = res;
  }
  function parseEdge(edge, a, b, reverse) {
    if (reverse) {
      edge = swap(edge, a, b);
      edge = startEnd(edge, b, a);
    } else {
      edge = startEnd(edge, a, b);
    }
    return edge;
  }
  function swap(orig, v1, v2) {
    return orig === v1 ? v2 : orig === v2 ? v1 : orig;
  }
  function startEnd(v, start, end) {
    return v === "start" ? start : v === "end" ? end : v;
  }
  function setInflateAmount(properties, { inflateAmount }, ratio) {
    properties.inflateAmount = inflateAmount === "auto" ? ratio === 1 ? 0.33 : 0 : inflateAmount;
  }
  function getRatioAndOffset(rotation, circumference, cutout) {
    let ratioX = 1;
    let ratioY = 1;
    let offsetX = 0;
    let offsetY = 0;
    if (circumference < TAU) {
      const startAngle = rotation;
      const endAngle = startAngle + circumference;
      const startX = Math.cos(startAngle);
      const startY = Math.sin(startAngle);
      const endX = Math.cos(endAngle);
      const endY = Math.sin(endAngle);
      const calcMax = (angle, a, b) => _angleBetween(angle, startAngle, endAngle, true) ? 1 : Math.max(a, a * cutout, b, b * cutout);
      const calcMin = (angle, a, b) => _angleBetween(angle, startAngle, endAngle, true) ? -1 : Math.min(a, a * cutout, b, b * cutout);
      const maxX = calcMax(0, startX, endX);
      const maxY = calcMax(HALF_PI, startY, endY);
      const minX = calcMin(PI, startX, endX);
      const minY = calcMin(PI + HALF_PI, startY, endY);
      ratioX = (maxX - minX) / 2;
      ratioY = (maxY - minY) / 2;
      offsetX = -(maxX + minX) / 2;
      offsetY = -(maxY + minY) / 2;
    }
    return {
      ratioX,
      ratioY,
      offsetX,
      offsetY
    };
  }
  function abstract() {
    throw new Error("This method is not implemented: Check that a complete date adapter is provided.");
  }
  function binarySearch(metaset, axis, value, intersect) {
    const { controller, data, _sorted } = metaset;
    const iScale = controller._cachedMeta.iScale;
    const spanGaps = metaset.dataset ? metaset.dataset.options ? metaset.dataset.options.spanGaps : null : null;
    if (iScale && axis === iScale.axis && axis !== "r" && _sorted && data.length) {
      const lookupMethod = iScale._reversePixels ? _rlookupByKey : _lookupByKey;
      if (!intersect) {
        const result = lookupMethod(data, axis, value);
        if (spanGaps) {
          const { vScale } = controller._cachedMeta;
          const { _parsed } = metaset;
          const distanceToDefinedLo = _parsed.slice(0, result.lo + 1).reverse().findIndex((point) => !isNullOrUndef(point[vScale.axis]));
          result.lo -= Math.max(0, distanceToDefinedLo);
          const distanceToDefinedHi = _parsed.slice(result.hi).findIndex((point) => !isNullOrUndef(point[vScale.axis]));
          result.hi += Math.max(0, distanceToDefinedHi);
        }
        return result;
      } else if (controller._sharedOptions) {
        const el = data[0];
        const range = typeof el.getRange === "function" && el.getRange(axis);
        if (range) {
          const start = lookupMethod(data, axis, value - range);
          const end = lookupMethod(data, axis, value + range);
          return {
            lo: start.lo,
            hi: end.hi
          };
        }
      }
    }
    return {
      lo: 0,
      hi: data.length - 1
    };
  }
  function evaluateInteractionItems(chart, axis, position, handler, intersect) {
    const metasets = chart.getSortedVisibleDatasetMetas();
    const value = position[axis];
    for (let i2 = 0, ilen = metasets.length; i2 < ilen; ++i2) {
      const { index: index2, data } = metasets[i2];
      const { lo, hi } = binarySearch(metasets[i2], axis, value, intersect);
      for (let j = lo; j <= hi; ++j) {
        const element = data[j];
        if (!element.skip) {
          handler(element, index2, j);
        }
      }
    }
  }
  function getDistanceMetricForAxis(axis) {
    const useX = axis.indexOf("x") !== -1;
    const useY = axis.indexOf("y") !== -1;
    return function(pt1, pt2) {
      const deltaX = useX ? Math.abs(pt1.x - pt2.x) : 0;
      const deltaY = useY ? Math.abs(pt1.y - pt2.y) : 0;
      return Math.sqrt(Math.pow(deltaX, 2) + Math.pow(deltaY, 2));
    };
  }
  function getIntersectItems(chart, position, axis, useFinalPosition, includeInvisible) {
    const items = [];
    if (!includeInvisible && !chart.isPointInArea(position)) {
      return items;
    }
    const evaluationFunc = function(element, datasetIndex, index2) {
      if (!includeInvisible && !_isPointInArea(element, chart.chartArea, 0)) {
        return;
      }
      if (element.inRange(position.x, position.y, useFinalPosition)) {
        items.push({
          element,
          datasetIndex,
          index: index2
        });
      }
    };
    evaluateInteractionItems(chart, axis, position, evaluationFunc, true);
    return items;
  }
  function getNearestRadialItems(chart, position, axis, useFinalPosition) {
    let items = [];
    function evaluationFunc(element, datasetIndex, index2) {
      const { startAngle, endAngle } = element.getProps([
        "startAngle",
        "endAngle"
      ], useFinalPosition);
      const { angle } = getAngleFromPoint(element, {
        x: position.x,
        y: position.y
      });
      if (_angleBetween(angle, startAngle, endAngle)) {
        items.push({
          element,
          datasetIndex,
          index: index2
        });
      }
    }
    evaluateInteractionItems(chart, axis, position, evaluationFunc);
    return items;
  }
  function getNearestCartesianItems(chart, position, axis, intersect, useFinalPosition, includeInvisible) {
    let items = [];
    const distanceMetric = getDistanceMetricForAxis(axis);
    let minDistance = Number.POSITIVE_INFINITY;
    function evaluationFunc(element, datasetIndex, index2) {
      const inRange2 = element.inRange(position.x, position.y, useFinalPosition);
      if (intersect && !inRange2) {
        return;
      }
      const center = element.getCenterPoint(useFinalPosition);
      const pointInArea = !!includeInvisible || chart.isPointInArea(center);
      if (!pointInArea && !inRange2) {
        return;
      }
      const distance = distanceMetric(position, center);
      if (distance < minDistance) {
        items = [
          {
            element,
            datasetIndex,
            index: index2
          }
        ];
        minDistance = distance;
      } else if (distance === minDistance) {
        items.push({
          element,
          datasetIndex,
          index: index2
        });
      }
    }
    evaluateInteractionItems(chart, axis, position, evaluationFunc);
    return items;
  }
  function getNearestItems(chart, position, axis, intersect, useFinalPosition, includeInvisible) {
    if (!includeInvisible && !chart.isPointInArea(position)) {
      return [];
    }
    return axis === "r" && !intersect ? getNearestRadialItems(chart, position, axis, useFinalPosition) : getNearestCartesianItems(chart, position, axis, intersect, useFinalPosition, includeInvisible);
  }
  function getAxisItems(chart, position, axis, intersect, useFinalPosition) {
    const items = [];
    const rangeMethod = axis === "x" ? "inXRange" : "inYRange";
    let intersectsItem = false;
    evaluateInteractionItems(chart, axis, position, (element, datasetIndex, index2) => {
      if (element[rangeMethod] && element[rangeMethod](position[axis], useFinalPosition)) {
        items.push({
          element,
          datasetIndex,
          index: index2
        });
        intersectsItem = intersectsItem || element.inRange(position.x, position.y, useFinalPosition);
      }
    });
    if (intersect && !intersectsItem) {
      return [];
    }
    return items;
  }
  function filterByPosition(array, position) {
    return array.filter((v) => v.pos === position);
  }
  function filterDynamicPositionByAxis(array, axis) {
    return array.filter((v) => STATIC_POSITIONS.indexOf(v.pos) === -1 && v.box.axis === axis);
  }
  function sortByWeight(array, reverse) {
    return array.sort((a, b) => {
      const v0 = reverse ? b : a;
      const v1 = reverse ? a : b;
      return v0.weight === v1.weight ? v0.index - v1.index : v0.weight - v1.weight;
    });
  }
  function wrapBoxes(boxes) {
    const layoutBoxes = [];
    let i2, ilen, box, pos, stack, stackWeight;
    for (i2 = 0, ilen = (boxes || []).length; i2 < ilen; ++i2) {
      box = boxes[i2];
      ({ position: pos, options: { stack, stackWeight = 1 } } = box);
      layoutBoxes.push({
        index: i2,
        box,
        pos,
        horizontal: box.isHorizontal(),
        weight: box.weight,
        stack: stack && pos + stack,
        stackWeight
      });
    }
    return layoutBoxes;
  }
  function buildStacks(layouts2) {
    const stacks = {};
    for (const wrap of layouts2) {
      const { stack, pos, stackWeight } = wrap;
      if (!stack || !STATIC_POSITIONS.includes(pos)) {
        continue;
      }
      const _stack = stacks[stack] || (stacks[stack] = {
        count: 0,
        placed: 0,
        weight: 0,
        size: 0
      });
      _stack.count++;
      _stack.weight += stackWeight;
    }
    return stacks;
  }
  function setLayoutDims(layouts2, params) {
    const stacks = buildStacks(layouts2);
    const { vBoxMaxWidth, hBoxMaxHeight } = params;
    let i2, ilen, layout;
    for (i2 = 0, ilen = layouts2.length; i2 < ilen; ++i2) {
      layout = layouts2[i2];
      const { fullSize } = layout.box;
      const stack = stacks[layout.stack];
      const factor = stack && layout.stackWeight / stack.weight;
      if (layout.horizontal) {
        layout.width = factor ? factor * vBoxMaxWidth : fullSize && params.availableWidth;
        layout.height = hBoxMaxHeight;
      } else {
        layout.width = vBoxMaxWidth;
        layout.height = factor ? factor * hBoxMaxHeight : fullSize && params.availableHeight;
      }
    }
    return stacks;
  }
  function buildLayoutBoxes(boxes) {
    const layoutBoxes = wrapBoxes(boxes);
    const fullSize = sortByWeight(layoutBoxes.filter((wrap) => wrap.box.fullSize), true);
    const left = sortByWeight(filterByPosition(layoutBoxes, "left"), true);
    const right = sortByWeight(filterByPosition(layoutBoxes, "right"));
    const top = sortByWeight(filterByPosition(layoutBoxes, "top"), true);
    const bottom = sortByWeight(filterByPosition(layoutBoxes, "bottom"));
    const centerHorizontal = filterDynamicPositionByAxis(layoutBoxes, "x");
    const centerVertical = filterDynamicPositionByAxis(layoutBoxes, "y");
    return {
      fullSize,
      leftAndTop: left.concat(top),
      rightAndBottom: right.concat(centerVertical).concat(bottom).concat(centerHorizontal),
      chartArea: filterByPosition(layoutBoxes, "chartArea"),
      vertical: left.concat(right).concat(centerVertical),
      horizontal: top.concat(bottom).concat(centerHorizontal)
    };
  }
  function getCombinedMax(maxPadding, chartArea, a, b) {
    return Math.max(maxPadding[a], chartArea[a]) + Math.max(maxPadding[b], chartArea[b]);
  }
  function updateMaxPadding(maxPadding, boxPadding) {
    maxPadding.top = Math.max(maxPadding.top, boxPadding.top);
    maxPadding.left = Math.max(maxPadding.left, boxPadding.left);
    maxPadding.bottom = Math.max(maxPadding.bottom, boxPadding.bottom);
    maxPadding.right = Math.max(maxPadding.right, boxPadding.right);
  }
  function updateDims(chartArea, params, layout, stacks) {
    const { pos, box } = layout;
    const maxPadding = chartArea.maxPadding;
    if (!isObject(pos)) {
      if (layout.size) {
        chartArea[pos] -= layout.size;
      }
      const stack = stacks[layout.stack] || {
        size: 0,
        count: 1
      };
      stack.size = Math.max(stack.size, layout.horizontal ? box.height : box.width);
      layout.size = stack.size / stack.count;
      chartArea[pos] += layout.size;
    }
    if (box.getPadding) {
      updateMaxPadding(maxPadding, box.getPadding());
    }
    const newWidth = Math.max(0, params.outerWidth - getCombinedMax(maxPadding, chartArea, "left", "right"));
    const newHeight = Math.max(0, params.outerHeight - getCombinedMax(maxPadding, chartArea, "top", "bottom"));
    const widthChanged = newWidth !== chartArea.w;
    const heightChanged = newHeight !== chartArea.h;
    chartArea.w = newWidth;
    chartArea.h = newHeight;
    return layout.horizontal ? {
      same: widthChanged,
      other: heightChanged
    } : {
      same: heightChanged,
      other: widthChanged
    };
  }
  function handleMaxPadding(chartArea) {
    const maxPadding = chartArea.maxPadding;
    function updatePos(pos) {
      const change = Math.max(maxPadding[pos] - chartArea[pos], 0);
      chartArea[pos] += change;
      return change;
    }
    chartArea.y += updatePos("top");
    chartArea.x += updatePos("left");
    updatePos("right");
    updatePos("bottom");
  }
  function getMargins(horizontal, chartArea) {
    const maxPadding = chartArea.maxPadding;
    function marginForPositions(positions2) {
      const margin = {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0
      };
      positions2.forEach((pos) => {
        margin[pos] = Math.max(chartArea[pos], maxPadding[pos]);
      });
      return margin;
    }
    return horizontal ? marginForPositions([
      "left",
      "right"
    ]) : marginForPositions([
      "top",
      "bottom"
    ]);
  }
  function fitBoxes(boxes, chartArea, params, stacks) {
    const refitBoxes = [];
    let i2, ilen, layout, box, refit, changed;
    for (i2 = 0, ilen = boxes.length, refit = 0; i2 < ilen; ++i2) {
      layout = boxes[i2];
      box = layout.box;
      box.update(layout.width || chartArea.w, layout.height || chartArea.h, getMargins(layout.horizontal, chartArea));
      const { same: same2, other } = updateDims(chartArea, params, layout, stacks);
      refit |= same2 && refitBoxes.length;
      changed = changed || other;
      if (!box.fullSize) {
        refitBoxes.push(layout);
      }
    }
    return refit && fitBoxes(refitBoxes, chartArea, params, stacks) || changed;
  }
  function setBoxDims(box, left, top, width, height) {
    box.top = top;
    box.left = left;
    box.right = left + width;
    box.bottom = top + height;
    box.width = width;
    box.height = height;
  }
  function placeBoxes(boxes, chartArea, params, stacks) {
    const userPadding = params.padding;
    let { x, y } = chartArea;
    for (const layout of boxes) {
      const box = layout.box;
      const stack = stacks[layout.stack] || {
        placed: 0,
        weight: 1
      };
      const weight = layout.stackWeight / stack.weight || 1;
      if (layout.horizontal) {
        const width = chartArea.w * weight;
        const height = stack.size || box.height;
        if (defined(stack.start)) {
          y = stack.start;
        }
        if (box.fullSize) {
          setBoxDims(box, userPadding.left, y, params.outerWidth - userPadding.right - userPadding.left, height);
        } else {
          setBoxDims(box, chartArea.left + stack.placed, y, width, height);
        }
        stack.start = y;
        stack.placed += width;
        y = box.bottom;
      } else {
        const height = chartArea.h * weight;
        const width = stack.size || box.width;
        if (defined(stack.start)) {
          x = stack.start;
        }
        if (box.fullSize) {
          setBoxDims(box, x, userPadding.top, width, params.outerHeight - userPadding.bottom - userPadding.top);
        } else {
          setBoxDims(box, x, chartArea.top + stack.placed, width, height);
        }
        stack.start = x;
        stack.placed += height;
        x = box.right;
      }
    }
    chartArea.x = x;
    chartArea.y = y;
  }
  function initCanvas(canvas, aspectRatio) {
    const style = canvas.style;
    const renderHeight = canvas.getAttribute("height");
    const renderWidth = canvas.getAttribute("width");
    canvas[EXPANDO_KEY] = {
      initial: {
        height: renderHeight,
        width: renderWidth,
        style: {
          display: style.display,
          height: style.height,
          width: style.width
        }
      }
    };
    style.display = style.display || "block";
    style.boxSizing = style.boxSizing || "border-box";
    if (isNullOrEmpty(renderWidth)) {
      const displayWidth = readUsedSize(canvas, "width");
      if (displayWidth !== void 0) {
        canvas.width = displayWidth;
      }
    }
    if (isNullOrEmpty(renderHeight)) {
      if (canvas.style.height === "") {
        canvas.height = canvas.width / (aspectRatio || 2);
      } else {
        const displayHeight = readUsedSize(canvas, "height");
        if (displayHeight !== void 0) {
          canvas.height = displayHeight;
        }
      }
    }
    return canvas;
  }
  function addListener(node, type, listener) {
    if (node) {
      node.addEventListener(type, listener, eventListenerOptions);
    }
  }
  function removeListener(chart, type, listener) {
    if (chart && chart.canvas) {
      chart.canvas.removeEventListener(type, listener, eventListenerOptions);
    }
  }
  function fromNativeEvent(event, chart) {
    const type = EVENT_TYPES[event.type] || event.type;
    const { x, y } = getRelativePosition(event, chart);
    return {
      type,
      chart,
      native: event,
      x: x !== void 0 ? x : null,
      y: y !== void 0 ? y : null
    };
  }
  function nodeListContains(nodeList, canvas) {
    for (const node of nodeList) {
      if (node === canvas || node.contains(canvas)) {
        return true;
      }
    }
  }
  function createAttachObserver(chart, type, listener) {
    const canvas = chart.canvas;
    const observer = new MutationObserver((entries) => {
      let trigger = false;
      for (const entry of entries) {
        trigger = trigger || nodeListContains(entry.addedNodes, canvas);
        trigger = trigger && !nodeListContains(entry.removedNodes, canvas);
      }
      if (trigger) {
        listener();
      }
    });
    observer.observe(document, {
      childList: true,
      subtree: true
    });
    return observer;
  }
  function createDetachObserver(chart, type, listener) {
    const canvas = chart.canvas;
    const observer = new MutationObserver((entries) => {
      let trigger = false;
      for (const entry of entries) {
        trigger = trigger || nodeListContains(entry.removedNodes, canvas);
        trigger = trigger && !nodeListContains(entry.addedNodes, canvas);
      }
      if (trigger) {
        listener();
      }
    });
    observer.observe(document, {
      childList: true,
      subtree: true
    });
    return observer;
  }
  function onWindowResize() {
    const dpr = window.devicePixelRatio;
    if (dpr === oldDevicePixelRatio) {
      return;
    }
    oldDevicePixelRatio = dpr;
    drpListeningCharts.forEach((resize, chart) => {
      if (chart.currentDevicePixelRatio !== dpr) {
        resize();
      }
    });
  }
  function listenDevicePixelRatioChanges(chart, resize) {
    if (!drpListeningCharts.size) {
      window.addEventListener("resize", onWindowResize);
    }
    drpListeningCharts.set(chart, resize);
  }
  function unlistenDevicePixelRatioChanges(chart) {
    drpListeningCharts.delete(chart);
    if (!drpListeningCharts.size) {
      window.removeEventListener("resize", onWindowResize);
    }
  }
  function createResizeObserver(chart, type, listener) {
    const canvas = chart.canvas;
    const container = canvas && _getParentNode(canvas);
    if (!container) {
      return;
    }
    const resize = throttled((width, height) => {
      const w = container.clientWidth;
      listener(width, height);
      if (w < container.clientWidth) {
        listener();
      }
    }, window);
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const width = entry.contentRect.width;
      const height = entry.contentRect.height;
      if (width === 0 && height === 0) {
        return;
      }
      resize(width, height);
    });
    observer.observe(container);
    listenDevicePixelRatioChanges(chart, resize);
    return observer;
  }
  function releaseObserver(chart, type, observer) {
    if (observer) {
      observer.disconnect();
    }
    if (type === "resize") {
      unlistenDevicePixelRatioChanges(chart);
    }
  }
  function createProxyAndListen(chart, type, listener) {
    const canvas = chart.canvas;
    const proxy = throttled((event) => {
      if (chart.ctx !== null) {
        listener(fromNativeEvent(event, chart));
      }
    }, chart);
    addListener(canvas, type, proxy);
    return proxy;
  }
  function _detectPlatform(canvas) {
    if (!_isDomSupported() || typeof OffscreenCanvas !== "undefined" && canvas instanceof OffscreenCanvas) {
      return BasicPlatform;
    }
    return DomPlatform;
  }
  function autoSkip(scale, ticks) {
    const tickOpts = scale.options.ticks;
    const determinedMaxTicks = determineMaxTicks(scale);
    const ticksLimit = Math.min(tickOpts.maxTicksLimit || determinedMaxTicks, determinedMaxTicks);
    const majorIndices = tickOpts.major.enabled ? getMajorIndices(ticks) : [];
    const numMajorIndices = majorIndices.length;
    const first = majorIndices[0];
    const last = majorIndices[numMajorIndices - 1];
    const newTicks = [];
    if (numMajorIndices > ticksLimit) {
      skipMajors(ticks, newTicks, majorIndices, numMajorIndices / ticksLimit);
      return newTicks;
    }
    const spacing = calculateSpacing(majorIndices, ticks, ticksLimit);
    if (numMajorIndices > 0) {
      let i2, ilen;
      const avgMajorSpacing = numMajorIndices > 1 ? Math.round((last - first) / (numMajorIndices - 1)) : null;
      skip(ticks, newTicks, spacing, isNullOrUndef(avgMajorSpacing) ? 0 : first - avgMajorSpacing, first);
      for (i2 = 0, ilen = numMajorIndices - 1; i2 < ilen; i2++) {
        skip(ticks, newTicks, spacing, majorIndices[i2], majorIndices[i2 + 1]);
      }
      skip(ticks, newTicks, spacing, last, isNullOrUndef(avgMajorSpacing) ? ticks.length : last + avgMajorSpacing);
      return newTicks;
    }
    skip(ticks, newTicks, spacing);
    return newTicks;
  }
  function determineMaxTicks(scale) {
    const offset = scale.options.offset;
    const tickLength = scale._tickSize();
    const maxScale = scale._length / tickLength + (offset ? 0 : 1);
    const maxChart = scale._maxLength / tickLength;
    return Math.floor(Math.min(maxScale, maxChart));
  }
  function calculateSpacing(majorIndices, ticks, ticksLimit) {
    const evenMajorSpacing = getEvenSpacing(majorIndices);
    const spacing = ticks.length / ticksLimit;
    if (!evenMajorSpacing) {
      return Math.max(spacing, 1);
    }
    const factors = _factorize(evenMajorSpacing);
    for (let i2 = 0, ilen = factors.length - 1; i2 < ilen; i2++) {
      const factor = factors[i2];
      if (factor > spacing) {
        return factor;
      }
    }
    return Math.max(spacing, 1);
  }
  function getMajorIndices(ticks) {
    const result = [];
    let i2, ilen;
    for (i2 = 0, ilen = ticks.length; i2 < ilen; i2++) {
      if (ticks[i2].major) {
        result.push(i2);
      }
    }
    return result;
  }
  function skipMajors(ticks, newTicks, majorIndices, spacing) {
    let count = 0;
    let next = majorIndices[0];
    let i2;
    spacing = Math.ceil(spacing);
    for (i2 = 0; i2 < ticks.length; i2++) {
      if (i2 === next) {
        newTicks.push(ticks[i2]);
        count++;
        next = majorIndices[count * spacing];
      }
    }
  }
  function skip(ticks, newTicks, spacing, majorStart, majorEnd) {
    const start = valueOrDefault(majorStart, 0);
    const end = Math.min(valueOrDefault(majorEnd, ticks.length), ticks.length);
    let count = 0;
    let length, i2, next;
    spacing = Math.ceil(spacing);
    if (majorEnd) {
      length = majorEnd - majorStart;
      spacing = length / Math.floor(length / spacing);
    }
    next = start;
    while (next < 0) {
      count++;
      next = Math.round(start + count * spacing);
    }
    for (i2 = Math.max(start, 0); i2 < end; i2++) {
      if (i2 === next) {
        newTicks.push(ticks[i2]);
        count++;
        next = Math.round(start + count * spacing);
      }
    }
  }
  function getEvenSpacing(arr) {
    const len = arr.length;
    let i2, diff;
    if (len < 2) {
      return false;
    }
    for (diff = arr[0], i2 = 1; i2 < len; ++i2) {
      if (arr[i2] - arr[i2 - 1] !== diff) {
        return false;
      }
    }
    return diff;
  }
  function sample(arr, numItems) {
    const result = [];
    const increment = arr.length / numItems;
    const len = arr.length;
    let i2 = 0;
    for (; i2 < len; i2 += increment) {
      result.push(arr[Math.floor(i2)]);
    }
    return result;
  }
  function getPixelForGridLine(scale, index2, offsetGridLines) {
    const length = scale.ticks.length;
    const validIndex2 = Math.min(index2, length - 1);
    const start = scale._startPixel;
    const end = scale._endPixel;
    const epsilon = 1e-6;
    let lineValue = scale.getPixelForTick(validIndex2);
    let offset;
    if (offsetGridLines) {
      if (length === 1) {
        offset = Math.max(lineValue - start, end - lineValue);
      } else if (index2 === 0) {
        offset = (scale.getPixelForTick(1) - lineValue) / 2;
      } else {
        offset = (lineValue - scale.getPixelForTick(validIndex2 - 1)) / 2;
      }
      lineValue += validIndex2 < index2 ? offset : -offset;
      if (lineValue < start - epsilon || lineValue > end + epsilon) {
        return;
      }
    }
    return lineValue;
  }
  function garbageCollect(caches, length) {
    each(caches, (cache) => {
      const gc = cache.gc;
      const gcLen = gc.length / 2;
      let i2;
      if (gcLen > length) {
        for (i2 = 0; i2 < gcLen; ++i2) {
          delete cache.data[gc[i2]];
        }
        gc.splice(0, gcLen);
      }
    });
  }
  function getTickMarkLength(options) {
    return options.drawTicks ? options.tickLength : 0;
  }
  function getTitleHeight(options, fallback) {
    if (!options.display) {
      return 0;
    }
    const font = toFont(options.font, fallback);
    const padding = toPadding(options.padding);
    const lines = isArray(options.text) ? options.text.length : 1;
    return lines * font.lineHeight + padding.height;
  }
  function createScaleContext(parent, scale) {
    return createContext(parent, {
      scale,
      type: "scale"
    });
  }
  function createTickContext(parent, index2, tick) {
    return createContext(parent, {
      tick,
      index: index2,
      type: "tick"
    });
  }
  function titleAlign(align, position, reverse) {
    let ret = _toLeftRightCenter(align);
    if (reverse && position !== "right" || !reverse && position === "right") {
      ret = reverseAlign(ret);
    }
    return ret;
  }
  function titleArgs(scale, offset, position, align) {
    const { top, left, bottom, right, chart } = scale;
    const { chartArea, scales: scales2 } = chart;
    let rotation = 0;
    let maxWidth, titleX, titleY;
    const height = bottom - top;
    const width = right - left;
    if (scale.isHorizontal()) {
      titleX = _alignStartEnd(align, left, right);
      if (isObject(position)) {
        const positionAxisID = Object.keys(position)[0];
        const value = position[positionAxisID];
        titleY = scales2[positionAxisID].getPixelForValue(value) + height - offset;
      } else if (position === "center") {
        titleY = (chartArea.bottom + chartArea.top) / 2 + height - offset;
      } else {
        titleY = offsetFromEdge(scale, position, offset);
      }
      maxWidth = right - left;
    } else {
      if (isObject(position)) {
        const positionAxisID = Object.keys(position)[0];
        const value = position[positionAxisID];
        titleX = scales2[positionAxisID].getPixelForValue(value) - width + offset;
      } else if (position === "center") {
        titleX = (chartArea.left + chartArea.right) / 2 - width + offset;
      } else {
        titleX = offsetFromEdge(scale, position, offset);
      }
      titleY = _alignStartEnd(align, bottom, top);
      rotation = position === "left" ? -HALF_PI : HALF_PI;
    }
    return {
      titleX,
      titleY,
      maxWidth,
      rotation
    };
  }
  function registerDefaults(item, scope, parentScope) {
    const itemDefaults = merge(/* @__PURE__ */ Object.create(null), [
      parentScope ? defaults.get(parentScope) : {},
      defaults.get(scope),
      item.defaults
    ]);
    defaults.set(scope, itemDefaults);
    if (item.defaultRoutes) {
      routeDefaults(scope, item.defaultRoutes);
    }
    if (item.descriptors) {
      defaults.describe(scope, item.descriptors);
    }
  }
  function routeDefaults(scope, routes) {
    Object.keys(routes).forEach((property) => {
      const propertyParts = property.split(".");
      const sourceName = propertyParts.pop();
      const sourceScope = [
        scope
      ].concat(propertyParts).join(".");
      const parts = routes[property].split(".");
      const targetName = parts.pop();
      const targetScope = parts.join(".");
      defaults.route(sourceScope, sourceName, targetScope, targetName);
    });
  }
  function isIChartComponent(proto) {
    return "id" in proto && "defaults" in proto;
  }
  function allPlugins(config) {
    const localIds = {};
    const plugins2 = [];
    const keys = Object.keys(registry.plugins.items);
    for (let i2 = 0; i2 < keys.length; i2++) {
      plugins2.push(registry.getPlugin(keys[i2]));
    }
    const local = config.plugins || [];
    for (let i2 = 0; i2 < local.length; i2++) {
      const plugin = local[i2];
      if (plugins2.indexOf(plugin) === -1) {
        plugins2.push(plugin);
        localIds[plugin.id] = true;
      }
    }
    return {
      plugins: plugins2,
      localIds
    };
  }
  function getOpts(options, all) {
    if (!all && options === false) {
      return null;
    }
    if (options === true) {
      return {};
    }
    return options;
  }
  function createDescriptors(chart, { plugins: plugins2, localIds }, options, all) {
    const result = [];
    const context = chart.getContext();
    for (const plugin of plugins2) {
      const id = plugin.id;
      const opts = getOpts(options[id], all);
      if (opts === null) {
        continue;
      }
      result.push({
        plugin,
        options: pluginOpts(chart.config, {
          plugin,
          local: localIds[id]
        }, opts, context)
      });
    }
    return result;
  }
  function pluginOpts(config, { plugin, local }, opts, context) {
    const keys = config.pluginScopeKeys(plugin);
    const scopes = config.getOptionScopes(opts, keys);
    if (local && plugin.defaults) {
      scopes.push(plugin.defaults);
    }
    return config.createResolver(scopes, context, [
      ""
    ], {
      scriptable: false,
      indexable: false,
      allKeys: true
    });
  }
  function getIndexAxis(type, options) {
    const datasetDefaults = defaults.datasets[type] || {};
    const datasetOptions = (options.datasets || {})[type] || {};
    return datasetOptions.indexAxis || options.indexAxis || datasetDefaults.indexAxis || "x";
  }
  function getAxisFromDefaultScaleID(id, indexAxis) {
    let axis = id;
    if (id === "_index_") {
      axis = indexAxis;
    } else if (id === "_value_") {
      axis = indexAxis === "x" ? "y" : "x";
    }
    return axis;
  }
  function getDefaultScaleIDFromAxis(axis, indexAxis) {
    return axis === indexAxis ? "_index_" : "_value_";
  }
  function idMatchesAxis(id) {
    if (id === "x" || id === "y" || id === "r") {
      return id;
    }
  }
  function axisFromPosition(position) {
    if (position === "top" || position === "bottom") {
      return "x";
    }
    if (position === "left" || position === "right") {
      return "y";
    }
  }
  function determineAxis(id, ...scaleOptions) {
    if (idMatchesAxis(id)) {
      return id;
    }
    for (const opts of scaleOptions) {
      const axis = opts.axis || axisFromPosition(opts.position) || id.length > 1 && idMatchesAxis(id[0].toLowerCase());
      if (axis) {
        return axis;
      }
    }
    throw new Error(`Cannot determine type of '${id}' axis. Please provide 'axis' or 'position' option.`);
  }
  function getAxisFromDataset(id, axis, dataset) {
    if (dataset[axis + "AxisID"] === id) {
      return {
        axis
      };
    }
  }
  function retrieveAxisFromDatasets(id, config) {
    if (config.data && config.data.datasets) {
      const boundDs = config.data.datasets.filter((d) => d.xAxisID === id || d.yAxisID === id);
      if (boundDs.length) {
        return getAxisFromDataset(id, "x", boundDs[0]) || getAxisFromDataset(id, "y", boundDs[0]);
      }
    }
    return {};
  }
  function mergeScaleConfig(config, options) {
    const chartDefaults = overrides[config.type] || {
      scales: {}
    };
    const configScales = options.scales || {};
    const chartIndexAxis = getIndexAxis(config.type, options);
    const scales2 = /* @__PURE__ */ Object.create(null);
    Object.keys(configScales).forEach((id) => {
      const scaleConf = configScales[id];
      if (!isObject(scaleConf)) {
        return console.error(`Invalid scale configuration for scale: ${id}`);
      }
      if (scaleConf._proxy) {
        return console.warn(`Ignoring resolver passed as options for scale: ${id}`);
      }
      const axis = determineAxis(id, scaleConf, retrieveAxisFromDatasets(id, config), defaults.scales[scaleConf.type]);
      const defaultId = getDefaultScaleIDFromAxis(axis, chartIndexAxis);
      const defaultScaleOptions = chartDefaults.scales || {};
      scales2[id] = mergeIf(/* @__PURE__ */ Object.create(null), [
        {
          axis
        },
        scaleConf,
        defaultScaleOptions[axis],
        defaultScaleOptions[defaultId]
      ]);
    });
    config.data.datasets.forEach((dataset) => {
      const type = dataset.type || config.type;
      const indexAxis = dataset.indexAxis || getIndexAxis(type, options);
      const datasetDefaults = overrides[type] || {};
      const defaultScaleOptions = datasetDefaults.scales || {};
      Object.keys(defaultScaleOptions).forEach((defaultID) => {
        const axis = getAxisFromDefaultScaleID(defaultID, indexAxis);
        const id = dataset[axis + "AxisID"] || axis;
        scales2[id] = scales2[id] || /* @__PURE__ */ Object.create(null);
        mergeIf(scales2[id], [
          {
            axis
          },
          configScales[id],
          defaultScaleOptions[defaultID]
        ]);
      });
    });
    Object.keys(scales2).forEach((key) => {
      const scale = scales2[key];
      mergeIf(scale, [
        defaults.scales[scale.type],
        defaults.scale
      ]);
    });
    return scales2;
  }
  function initOptions(config) {
    const options = config.options || (config.options = {});
    options.plugins = valueOrDefault(options.plugins, {});
    options.scales = mergeScaleConfig(config, options);
  }
  function initData(data) {
    data = data || {};
    data.datasets = data.datasets || [];
    data.labels = data.labels || [];
    return data;
  }
  function initConfig(config) {
    config = config || {};
    config.data = initData(config.data);
    initOptions(config);
    return config;
  }
  function cachedKeys(cacheKey, generate) {
    let keys = keyCache.get(cacheKey);
    if (!keys) {
      keys = generate();
      keyCache.set(cacheKey, keys);
      keysCached.add(keys);
    }
    return keys;
  }
  function getResolver(resolverCache, scopes, prefixes) {
    let cache = resolverCache.get(scopes);
    if (!cache) {
      cache = /* @__PURE__ */ new Map();
      resolverCache.set(scopes, cache);
    }
    const cacheKey = prefixes.join();
    let cached = cache.get(cacheKey);
    if (!cached) {
      const resolver = _createResolver(scopes, prefixes);
      cached = {
        resolver,
        subPrefixes: prefixes.filter((p) => !p.toLowerCase().includes("hover"))
      };
      cache.set(cacheKey, cached);
    }
    return cached;
  }
  function needContext(proxy, names3) {
    const { isScriptable, isIndexable } = _descriptors(proxy);
    for (const prop of names3) {
      const scriptable = isScriptable(prop);
      const indexable = isIndexable(prop);
      const value = (indexable || scriptable) && proxy[prop];
      if (scriptable && (isFunction(value) || hasFunction(value)) || indexable && isArray(value)) {
        return true;
      }
    }
    return false;
  }
  function positionIsHorizontal(position, axis) {
    return position === "top" || position === "bottom" || KNOWN_POSITIONS.indexOf(position) === -1 && axis === "x";
  }
  function compare2Level(l1, l2) {
    return function(a, b) {
      return a[l1] === b[l1] ? a[l2] - b[l2] : a[l1] - b[l1];
    };
  }
  function onAnimationsComplete(context) {
    const chart = context.chart;
    const animationOptions = chart.options.animation;
    chart.notifyPlugins("afterRender");
    callback(animationOptions && animationOptions.onComplete, [
      context
    ], chart);
  }
  function onAnimationProgress(context) {
    const chart = context.chart;
    const animationOptions = chart.options.animation;
    callback(animationOptions && animationOptions.onProgress, [
      context
    ], chart);
  }
  function getCanvas(item) {
    if (_isDomSupported() && typeof item === "string") {
      item = document.getElementById(item);
    } else if (item && item.length) {
      item = item[0];
    }
    if (item && item.canvas) {
      item = item.canvas;
    }
    return item;
  }
  function moveNumericKeys(obj, start, move) {
    const keys = Object.keys(obj);
    for (const key of keys) {
      const intKey = +key;
      if (intKey >= start) {
        const value = obj[key];
        delete obj[key];
        if (move > 0 || intKey > start) {
          obj[intKey + move] = value;
        }
      }
    }
  }
  function determineLastEvent(e, lastEvent, inChartArea, isClick) {
    if (!inChartArea || e.type === "mouseout") {
      return null;
    }
    if (isClick) {
      return lastEvent;
    }
    return e;
  }
  function invalidatePlugins() {
    return each(Chart.instances, (chart) => chart._plugins.invalidate());
  }
  function clipSelf(ctx, element, endAngle) {
    const { startAngle, x, y, outerRadius, innerRadius, options } = element;
    const { borderWidth, borderJoinStyle } = options;
    const outerAngleClip = Math.min(borderWidth / outerRadius, _normalizeAngle(startAngle - endAngle));
    ctx.beginPath();
    ctx.arc(x, y, outerRadius - borderWidth / 2, startAngle + outerAngleClip / 2, endAngle - outerAngleClip / 2);
    if (innerRadius > 0) {
      const innerAngleClip = Math.min(borderWidth / innerRadius, _normalizeAngle(startAngle - endAngle));
      ctx.arc(x, y, innerRadius + borderWidth / 2, endAngle - innerAngleClip / 2, startAngle + innerAngleClip / 2, true);
    } else {
      const clipWidth = Math.min(borderWidth / 2, outerRadius * _normalizeAngle(startAngle - endAngle));
      if (borderJoinStyle === "round") {
        ctx.arc(x, y, clipWidth, endAngle - PI / 2, startAngle + PI / 2, true);
      } else if (borderJoinStyle === "bevel") {
        const r = 2 * clipWidth * clipWidth;
        const endX = -r * Math.cos(endAngle + PI / 2) + x;
        const endY = -r * Math.sin(endAngle + PI / 2) + y;
        const startX = r * Math.cos(startAngle + PI / 2) + x;
        const startY = r * Math.sin(startAngle + PI / 2) + y;
        ctx.lineTo(endX, endY);
        ctx.lineTo(startX, startY);
      }
    }
    ctx.closePath();
    ctx.moveTo(0, 0);
    ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.clip("evenodd");
  }
  function clipArc(ctx, element, endAngle) {
    const { startAngle, pixelMargin, x, y, outerRadius, innerRadius } = element;
    let angleMargin = pixelMargin / outerRadius;
    ctx.beginPath();
    ctx.arc(x, y, outerRadius, startAngle - angleMargin, endAngle + angleMargin);
    if (innerRadius > pixelMargin) {
      angleMargin = pixelMargin / innerRadius;
      ctx.arc(x, y, innerRadius, endAngle + angleMargin, startAngle - angleMargin, true);
    } else {
      ctx.arc(x, y, pixelMargin, endAngle + HALF_PI, startAngle - HALF_PI);
    }
    ctx.closePath();
    ctx.clip();
  }
  function toRadiusCorners(value) {
    return _readValueToProps(value, [
      "outerStart",
      "outerEnd",
      "innerStart",
      "innerEnd"
    ]);
  }
  function parseBorderRadius$1(arc, innerRadius, outerRadius, angleDelta) {
    const o = toRadiusCorners(arc.options.borderRadius);
    const halfThickness = (outerRadius - innerRadius) / 2;
    const innerLimit = Math.min(halfThickness, angleDelta * innerRadius / 2);
    const computeOuterLimit = (val) => {
      const outerArcLimit = (outerRadius - Math.min(halfThickness, val)) * angleDelta / 2;
      return _limitValue(val, 0, Math.min(halfThickness, outerArcLimit));
    };
    return {
      outerStart: computeOuterLimit(o.outerStart),
      outerEnd: computeOuterLimit(o.outerEnd),
      innerStart: _limitValue(o.innerStart, 0, innerLimit),
      innerEnd: _limitValue(o.innerEnd, 0, innerLimit)
    };
  }
  function rThetaToXY(r, theta, x, y) {
    return {
      x: x + r * Math.cos(theta),
      y: y + r * Math.sin(theta)
    };
  }
  function pathFullCircle(ctx, element, offset, spacing) {
    const { x, y, startAngle: start, pixelMargin, innerRadius: innerR } = element;
    const outerRadius = Math.max(element.outerRadius + spacing + offset - pixelMargin, 0);
    const innerRadius = innerR > 0 ? innerR + spacing + offset + pixelMargin : 0;
    ctx.beginPath();
    ctx.arc(x, y, outerRadius, start, start + TAU);
    if (innerRadius > 0) {
      ctx.moveTo(x + Math.cos(start) * innerRadius, y + Math.sin(start) * innerRadius);
      ctx.arc(x, y, innerRadius, start + TAU, start, true);
    }
    ctx.closePath();
  }
  function pathArc(ctx, element, offset, spacing, end, circular) {
    const { x, y, startAngle: start, pixelMargin, innerRadius: innerR } = element;
    const { spacingMode = "angular" } = element.options;
    const alpha2 = end - start;
    if (circular && element.options.selfJoin && Math.abs(alpha2) >= TAU - 1e-4) {
      pathFullCircle(ctx, element, offset, spacing);
      return;
    }
    const outerRadius = Math.max(element.outerRadius + spacing + offset - pixelMargin, 0);
    let innerRadius = innerR > 0 ? innerR + spacing + offset + pixelMargin : 0;
    let outerSpacingOffset = 0;
    let innerSpacingOffset = 0;
    const beta = outerRadius > 0 ? Math.max(1e-3, alpha2 * outerRadius - offset / PI) / outerRadius : 1e-3;
    const angleOffset = (alpha2 - beta) / 2;
    if (spacing) {
      const noSpacingInnerRadius = innerR > 0 ? innerR - spacing : 0;
      const noSpacingOuterRadius = outerRadius > 0 ? outerRadius - spacing : 0;
      const avgNoSpacingRadius = (noSpacingInnerRadius + noSpacingOuterRadius) / 2;
      const proportionalOffset = (() => {
        const adjustedAngle = avgNoSpacingRadius !== 0 ? alpha2 * avgNoSpacingRadius / (avgNoSpacingRadius + spacing) : alpha2;
        return (alpha2 - adjustedAngle) / 2;
      })();
      const angularOffset = avgNoSpacingRadius > 0 ? Math.asin(Math.min(1, spacing / avgNoSpacingRadius)) : 0;
      const maxOffset = Math.max(0, beta / 2 - 1e-3);
      const maxOffsetSin = Math.sin(maxOffset);
      if (spacingMode === "parallel") {
        if (innerRadius === 0 && maxOffsetSin > 0) {
          const minInnerRadius = spacing / maxOffsetSin;
          const maxInnerRadius = Math.max(0, outerRadius - 1e-3);
          innerRadius = Math.min(minInnerRadius, maxInnerRadius);
        }
        const maxParallelSpacing = Math.min(outerRadius > 0 ? outerRadius * maxOffsetSin : Number.POSITIVE_INFINITY, innerRadius > 0 ? innerRadius * maxOffsetSin : Number.POSITIVE_INFINITY);
        const parallelSpacing = Math.min(spacing, maxParallelSpacing);
        outerSpacingOffset = outerRadius > 0 ? Math.asin(Math.min(1, parallelSpacing / outerRadius)) : Math.min(maxOffset, angularOffset);
        innerSpacingOffset = innerRadius > 0 ? Math.asin(Math.min(1, parallelSpacing / innerRadius)) : outerSpacingOffset;
      } else if (spacingMode === "proportional") {
        outerSpacingOffset = Math.min(maxOffset, proportionalOffset);
        innerSpacingOffset = Math.min(maxOffset, proportionalOffset);
      } else {
        outerSpacingOffset = Math.min(maxOffset, angularOffset);
        innerSpacingOffset = Math.min(maxOffset, angularOffset);
      }
    }
    const outerStartAngle = start + angleOffset + outerSpacingOffset;
    const outerEndAngle = end - angleOffset - outerSpacingOffset;
    const innerStartAngle = start + angleOffset + innerSpacingOffset;
    const innerEndAngle = end - angleOffset - innerSpacingOffset;
    const angleDelta = Math.min(outerEndAngle - outerStartAngle, innerEndAngle - innerStartAngle);
    const { outerStart, outerEnd, innerStart, innerEnd } = parseBorderRadius$1(element, innerRadius, outerRadius, angleDelta);
    const outerStartAdjustedRadius = outerRadius - outerStart;
    const outerEndAdjustedRadius = outerRadius - outerEnd;
    const outerStartAdjustedAngle = outerStartAngle + outerStart / outerStartAdjustedRadius;
    const outerEndAdjustedAngle = outerEndAngle - outerEnd / outerEndAdjustedRadius;
    const innerStartAdjustedRadius = innerRadius + innerStart;
    const innerEndAdjustedRadius = innerRadius + innerEnd;
    const innerStartAdjustedAngle = innerStartAngle + innerStart / innerStartAdjustedRadius;
    const innerEndAdjustedAngle = innerEndAngle - innerEnd / innerEndAdjustedRadius;
    ctx.beginPath();
    if (circular) {
      const outerMidAdjustedAngle = (outerStartAdjustedAngle + outerEndAdjustedAngle) / 2;
      ctx.arc(x, y, outerRadius, outerStartAdjustedAngle, outerMidAdjustedAngle);
      ctx.arc(x, y, outerRadius, outerMidAdjustedAngle, outerEndAdjustedAngle);
      if (outerEnd > 0) {
        const pCenter = rThetaToXY(outerEndAdjustedRadius, outerEndAdjustedAngle, x, y);
        ctx.arc(pCenter.x, pCenter.y, outerEnd, outerEndAdjustedAngle, outerEndAngle + HALF_PI);
      }
      const p4 = rThetaToXY(innerEndAdjustedRadius, innerEndAngle, x, y);
      ctx.lineTo(p4.x, p4.y);
      if (innerEnd > 0) {
        const pCenter = rThetaToXY(innerEndAdjustedRadius, innerEndAdjustedAngle, x, y);
        ctx.arc(pCenter.x, pCenter.y, innerEnd, innerEndAngle + HALF_PI, innerEndAdjustedAngle + Math.PI);
      }
      const innerMidAdjustedAngle = (innerEndAngle - innerEnd / innerRadius + (innerStartAngle + innerStart / innerRadius)) / 2;
      ctx.arc(x, y, innerRadius, innerEndAngle - innerEnd / innerRadius, innerMidAdjustedAngle, true);
      ctx.arc(x, y, innerRadius, innerMidAdjustedAngle, innerStartAngle + innerStart / innerRadius, true);
      if (innerStart > 0) {
        const pCenter = rThetaToXY(innerStartAdjustedRadius, innerStartAdjustedAngle, x, y);
        ctx.arc(pCenter.x, pCenter.y, innerStart, innerStartAdjustedAngle + Math.PI, innerStartAngle - HALF_PI);
      }
      const p8 = rThetaToXY(outerStartAdjustedRadius, outerStartAngle, x, y);
      ctx.lineTo(p8.x, p8.y);
      if (outerStart > 0) {
        const pCenter = rThetaToXY(outerStartAdjustedRadius, outerStartAdjustedAngle, x, y);
        ctx.arc(pCenter.x, pCenter.y, outerStart, outerStartAngle - HALF_PI, outerStartAdjustedAngle);
      }
    } else {
      ctx.moveTo(x, y);
      const outerStartX = Math.cos(outerStartAdjustedAngle) * outerRadius + x;
      const outerStartY = Math.sin(outerStartAdjustedAngle) * outerRadius + y;
      ctx.lineTo(outerStartX, outerStartY);
      const outerEndX = Math.cos(outerEndAdjustedAngle) * outerRadius + x;
      const outerEndY = Math.sin(outerEndAdjustedAngle) * outerRadius + y;
      ctx.lineTo(outerEndX, outerEndY);
    }
    ctx.closePath();
  }
  function drawArc(ctx, element, offset, spacing, circular) {
    const { fullCircles, startAngle, circumference } = element;
    let endAngle = element.endAngle;
    if (fullCircles) {
      pathArc(ctx, element, offset, spacing, endAngle, circular);
      for (let i2 = 0; i2 < fullCircles; ++i2) {
        ctx.fill();
      }
      if (!isNaN(circumference)) {
        endAngle = startAngle + (circumference % TAU || TAU);
      }
    }
    pathArc(ctx, element, offset, spacing, endAngle, circular);
    ctx.fill();
    return endAngle;
  }
  function drawBorder(ctx, element, offset, spacing, circular) {
    const { fullCircles, startAngle, circumference, options } = element;
    const { borderWidth, borderJoinStyle, borderDash, borderDashOffset, borderRadius } = options;
    const inner = options.borderAlign === "inner";
    if (!borderWidth) {
      return;
    }
    ctx.setLineDash(borderDash || []);
    ctx.lineDashOffset = borderDashOffset;
    if (inner) {
      ctx.lineWidth = borderWidth * 2;
      ctx.lineJoin = borderJoinStyle || "round";
    } else {
      ctx.lineWidth = borderWidth;
      ctx.lineJoin = borderJoinStyle || "bevel";
    }
    let endAngle = element.endAngle;
    const isFullCircle = Math.abs(endAngle - startAngle) >= TAU - 1e-4;
    if (fullCircles) {
      pathArc(ctx, element, offset, spacing, endAngle, circular);
      for (let i2 = 0; i2 < fullCircles; ++i2) {
        ctx.stroke();
      }
      if (!isNaN(circumference)) {
        endAngle = startAngle + (circumference % TAU || TAU);
      }
    }
    if (inner) {
      clipArc(ctx, element, endAngle);
    }
    const skipSelfClip = isFullCircle && element.innerRadius > 0;
    if (!skipSelfClip && options.selfJoin && endAngle - startAngle >= PI && borderRadius === 0 && borderJoinStyle !== "miter") {
      clipSelf(ctx, element, endAngle);
    }
    if (!fullCircles) {
      pathArc(ctx, element, offset, spacing, endAngle, circular);
      ctx.stroke();
    }
  }
  function setStyle(ctx, options, style = options) {
    ctx.lineCap = valueOrDefault(style.borderCapStyle, options.borderCapStyle);
    ctx.setLineDash(valueOrDefault(style.borderDash, options.borderDash));
    ctx.lineDashOffset = valueOrDefault(style.borderDashOffset, options.borderDashOffset);
    ctx.lineJoin = valueOrDefault(style.borderJoinStyle, options.borderJoinStyle);
    ctx.lineWidth = valueOrDefault(style.borderWidth, options.borderWidth);
    ctx.strokeStyle = valueOrDefault(style.borderColor, options.borderColor);
  }
  function lineTo(ctx, previous, target) {
    ctx.lineTo(target.x, target.y);
  }
  function getLineMethod(options) {
    if (options.stepped) {
      return _steppedLineTo;
    }
    if (options.tension || options.cubicInterpolationMode === "monotone") {
      return _bezierCurveTo;
    }
    return lineTo;
  }
  function pathVars(points, segment, params = {}) {
    const count = points.length;
    const { start: paramsStart = 0, end: paramsEnd = count - 1 } = params;
    const { start: segmentStart, end: segmentEnd } = segment;
    const start = Math.max(paramsStart, segmentStart);
    const end = Math.min(paramsEnd, segmentEnd);
    const outside = paramsStart < segmentStart && paramsEnd < segmentStart || paramsStart > segmentEnd && paramsEnd > segmentEnd;
    return {
      count,
      start,
      loop: segment.loop,
      ilen: end < start && !outside ? count + end - start : end - start
    };
  }
  function pathSegment(ctx, line, segment, params) {
    const { points, options } = line;
    const { count, start, loop, ilen } = pathVars(points, segment, params);
    const lineMethod = getLineMethod(options);
    let { move = true, reverse } = params || {};
    let i2, point, prev;
    for (i2 = 0; i2 <= ilen; ++i2) {
      point = points[(start + (reverse ? ilen - i2 : i2)) % count];
      if (point.skip) {
        continue;
      } else if (move) {
        ctx.moveTo(point.x, point.y);
        move = false;
      } else {
        lineMethod(ctx, prev, point, reverse, options.stepped);
      }
      prev = point;
    }
    if (loop) {
      point = points[(start + (reverse ? ilen : 0)) % count];
      lineMethod(ctx, prev, point, reverse, options.stepped);
    }
    return !!loop;
  }
  function fastPathSegment(ctx, line, segment, params) {
    const points = line.points;
    const { count, start, ilen } = pathVars(points, segment, params);
    const { move = true, reverse } = params || {};
    let avgX = 0;
    let countX = 0;
    let i2, point, prevX, minY, maxY, lastY;
    const pointIndex = (index2) => (start + (reverse ? ilen - index2 : index2)) % count;
    const drawX = () => {
      if (minY !== maxY) {
        ctx.lineTo(avgX, maxY);
        ctx.lineTo(avgX, minY);
        ctx.lineTo(avgX, lastY);
      }
    };
    if (move) {
      point = points[pointIndex(0)];
      ctx.moveTo(point.x, point.y);
    }
    for (i2 = 0; i2 <= ilen; ++i2) {
      point = points[pointIndex(i2)];
      if (point.skip) {
        continue;
      }
      const x = point.x;
      const y = point.y;
      const truncX = x | 0;
      if (truncX === prevX) {
        if (y < minY) {
          minY = y;
        } else if (y > maxY) {
          maxY = y;
        }
        avgX = (countX * avgX + x) / ++countX;
      } else {
        drawX();
        ctx.lineTo(x, y);
        prevX = truncX;
        countX = 0;
        minY = maxY = y;
      }
      lastY = y;
    }
    drawX();
  }
  function _getSegmentMethod(line) {
    const opts = line.options;
    const borderDash = opts.borderDash && opts.borderDash.length;
    const useFastPath = !line._decimated && !line._loop && !opts.tension && opts.cubicInterpolationMode !== "monotone" && !opts.stepped && !borderDash;
    return useFastPath ? fastPathSegment : pathSegment;
  }
  function _getInterpolationMethod(options) {
    if (options.stepped) {
      return _steppedInterpolation;
    }
    if (options.tension || options.cubicInterpolationMode === "monotone") {
      return _bezierInterpolation;
    }
    return _pointInLine;
  }
  function strokePathWithCache(ctx, line, start, count) {
    let path = line._path;
    if (!path) {
      path = line._path = new Path2D();
      if (line.path(path, start, count)) {
        path.closePath();
      }
    }
    setStyle(ctx, line.options);
    ctx.stroke(path);
  }
  function strokePathDirect(ctx, line, start, count) {
    const { segments, options } = line;
    const segmentMethod = _getSegmentMethod(line);
    for (const segment of segments) {
      setStyle(ctx, options, segment.style);
      ctx.beginPath();
      if (segmentMethod(ctx, line, segment, {
        start,
        end: start + count - 1
      })) {
        ctx.closePath();
      }
      ctx.stroke();
    }
  }
  function draw(ctx, line, start, count) {
    if (usePath2D && !line.options.segment) {
      strokePathWithCache(ctx, line, start, count);
    } else {
      strokePathDirect(ctx, line, start, count);
    }
  }
  function inRange$1(el, pos, axis, useFinalPosition) {
    const options = el.options;
    const { [axis]: value } = el.getProps([
      axis
    ], useFinalPosition);
    return Math.abs(pos - value) < options.radius + options.hitRadius;
  }
  function getBarBounds(bar, useFinalPosition) {
    const { x, y, base, width, height } = bar.getProps([
      "x",
      "y",
      "base",
      "width",
      "height"
    ], useFinalPosition);
    let left, right, top, bottom, half;
    if (bar.horizontal) {
      half = height / 2;
      left = Math.min(x, base);
      right = Math.max(x, base);
      top = y - half;
      bottom = y + half;
    } else {
      half = width / 2;
      left = x - half;
      right = x + half;
      top = Math.min(y, base);
      bottom = Math.max(y, base);
    }
    return {
      left,
      top,
      right,
      bottom
    };
  }
  function skipOrLimit(skip2, value, min, max) {
    return skip2 ? 0 : _limitValue(value, min, max);
  }
  function parseBorderWidth(bar, maxW, maxH) {
    const value = bar.options.borderWidth;
    const skip2 = bar.borderSkipped;
    const o = toTRBL(value);
    return {
      t: skipOrLimit(skip2.top, o.top, 0, maxH),
      r: skipOrLimit(skip2.right, o.right, 0, maxW),
      b: skipOrLimit(skip2.bottom, o.bottom, 0, maxH),
      l: skipOrLimit(skip2.left, o.left, 0, maxW)
    };
  }
  function parseBorderRadius(bar, maxW, maxH) {
    const { enableBorderRadius } = bar.getProps([
      "enableBorderRadius"
    ]);
    const value = bar.options.borderRadius;
    const o = toTRBLCorners(value);
    const maxR = Math.min(maxW, maxH);
    const skip2 = bar.borderSkipped;
    const enableBorder = enableBorderRadius || isObject(value);
    return {
      topLeft: skipOrLimit(!enableBorder || skip2.top || skip2.left, o.topLeft, 0, maxR),
      topRight: skipOrLimit(!enableBorder || skip2.top || skip2.right, o.topRight, 0, maxR),
      bottomLeft: skipOrLimit(!enableBorder || skip2.bottom || skip2.left, o.bottomLeft, 0, maxR),
      bottomRight: skipOrLimit(!enableBorder || skip2.bottom || skip2.right, o.bottomRight, 0, maxR)
    };
  }
  function boundingRects(bar) {
    const bounds = getBarBounds(bar);
    const width = bounds.right - bounds.left;
    const height = bounds.bottom - bounds.top;
    const border = parseBorderWidth(bar, width / 2, height / 2);
    const radius = parseBorderRadius(bar, width / 2, height / 2);
    return {
      outer: {
        x: bounds.left,
        y: bounds.top,
        w: width,
        h: height,
        radius
      },
      inner: {
        x: bounds.left + border.l,
        y: bounds.top + border.t,
        w: width - border.l - border.r,
        h: height - border.t - border.b,
        radius: {
          topLeft: Math.max(0, radius.topLeft - Math.max(border.t, border.l)),
          topRight: Math.max(0, radius.topRight - Math.max(border.t, border.r)),
          bottomLeft: Math.max(0, radius.bottomLeft - Math.max(border.b, border.l)),
          bottomRight: Math.max(0, radius.bottomRight - Math.max(border.b, border.r))
        }
      }
    };
  }
  function inRange(bar, x, y, useFinalPosition) {
    const skipX = x === null;
    const skipY = y === null;
    const skipBoth = skipX && skipY;
    const bounds = bar && !skipBoth && getBarBounds(bar, useFinalPosition);
    return bounds && (skipX || _isBetween(x, bounds.left, bounds.right)) && (skipY || _isBetween(y, bounds.top, bounds.bottom));
  }
  function hasRadius(radius) {
    return radius.topLeft || radius.topRight || radius.bottomLeft || radius.bottomRight;
  }
  function addNormalRectPath(ctx, rect) {
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
  }
  function inflateRect(rect, amount, refRect = {}) {
    const x = rect.x !== refRect.x ? -amount : 0;
    const y = rect.y !== refRect.y ? -amount : 0;
    const w = (rect.x + rect.w !== refRect.x + refRect.w ? amount : 0) - x;
    const h = (rect.y + rect.h !== refRect.y + refRect.h ? amount : 0) - y;
    return {
      x: rect.x + x,
      y: rect.y + y,
      w: rect.w + w,
      h: rect.h + h,
      radius: rect.radius
    };
  }
  function getBorderColor(i2) {
    return BORDER_COLORS[i2 % BORDER_COLORS.length];
  }
  function getBackgroundColor(i2) {
    return BACKGROUND_COLORS[i2 % BACKGROUND_COLORS.length];
  }
  function colorizeDefaultDataset(dataset, i2) {
    dataset.borderColor = getBorderColor(i2);
    dataset.backgroundColor = getBackgroundColor(i2);
    return ++i2;
  }
  function colorizeDoughnutDataset(dataset, i2) {
    dataset.backgroundColor = dataset.data.map(() => getBorderColor(i2++));
    return i2;
  }
  function colorizePolarAreaDataset(dataset, i2) {
    dataset.backgroundColor = dataset.data.map(() => getBackgroundColor(i2++));
    return i2;
  }
  function getColorizer(chart) {
    let i2 = 0;
    return (dataset, datasetIndex) => {
      const controller = chart.getDatasetMeta(datasetIndex).controller;
      if (controller instanceof DoughnutController) {
        i2 = colorizeDoughnutDataset(dataset, i2);
      } else if (controller instanceof PolarAreaController) {
        i2 = colorizePolarAreaDataset(dataset, i2);
      } else if (controller) {
        i2 = colorizeDefaultDataset(dataset, i2);
      }
    };
  }
  function containsColorsDefinitions(descriptors2) {
    let k;
    for (k in descriptors2) {
      if (descriptors2[k].borderColor || descriptors2[k].backgroundColor) {
        return true;
      }
    }
    return false;
  }
  function containsColorsDefinition(descriptor) {
    return descriptor && (descriptor.borderColor || descriptor.backgroundColor);
  }
  function containsDefaultColorsDefenitions() {
    return defaults.borderColor !== "rgba(0,0,0,0.1)" || defaults.backgroundColor !== "rgba(0,0,0,0.1)";
  }
  function lttbDecimation(data, start, count, availableWidth, options) {
    const samples = options.samples || availableWidth;
    if (samples >= count) {
      return data.slice(start, start + count);
    }
    const decimated = [];
    const bucketWidth = (count - 2) / (samples - 2);
    let sampledIndex = 0;
    const endIndex = start + count - 1;
    let a = start;
    let i2, maxAreaPoint, maxArea, area, nextA;
    decimated[sampledIndex++] = data[a];
    for (i2 = 0; i2 < samples - 2; i2++) {
      let avgX = 0;
      let avgY = 0;
      let j;
      const avgRangeStart = Math.floor((i2 + 1) * bucketWidth) + 1 + start;
      const avgRangeEnd = Math.min(Math.floor((i2 + 2) * bucketWidth) + 1, count) + start;
      const avgRangeLength = avgRangeEnd - avgRangeStart;
      for (j = avgRangeStart; j < avgRangeEnd; j++) {
        avgX += data[j].x;
        avgY += data[j].y;
      }
      avgX /= avgRangeLength;
      avgY /= avgRangeLength;
      const rangeOffs = Math.floor(i2 * bucketWidth) + 1 + start;
      const rangeTo = Math.min(Math.floor((i2 + 1) * bucketWidth) + 1, count) + start;
      const { x: pointAx, y: pointAy } = data[a];
      maxArea = area = -1;
      for (j = rangeOffs; j < rangeTo; j++) {
        area = 0.5 * Math.abs((pointAx - avgX) * (data[j].y - pointAy) - (pointAx - data[j].x) * (avgY - pointAy));
        if (area > maxArea) {
          maxArea = area;
          maxAreaPoint = data[j];
          nextA = j;
        }
      }
      decimated[sampledIndex++] = maxAreaPoint;
      a = nextA;
    }
    decimated[sampledIndex++] = data[endIndex];
    return decimated;
  }
  function minMaxDecimation(data, start, count, availableWidth) {
    let avgX = 0;
    let countX = 0;
    let i2, point, x, y, prevX, minIndex, maxIndex, startIndex, minY, maxY;
    const decimated = [];
    const endIndex = start + count - 1;
    const xMin = data[start].x;
    const xMax = data[endIndex].x;
    const dx = xMax - xMin;
    for (i2 = start; i2 < start + count; ++i2) {
      point = data[i2];
      x = (point.x - xMin) / dx * availableWidth;
      y = point.y;
      const truncX = x | 0;
      if (truncX === prevX) {
        if (y < minY) {
          minY = y;
          minIndex = i2;
        } else if (y > maxY) {
          maxY = y;
          maxIndex = i2;
        }
        avgX = (countX * avgX + point.x) / ++countX;
      } else {
        const lastIndex = i2 - 1;
        if (!isNullOrUndef(minIndex) && !isNullOrUndef(maxIndex)) {
          const intermediateIndex1 = Math.min(minIndex, maxIndex);
          const intermediateIndex2 = Math.max(minIndex, maxIndex);
          if (intermediateIndex1 !== startIndex && intermediateIndex1 !== lastIndex) {
            decimated.push({
              ...data[intermediateIndex1],
              x: avgX
            });
          }
          if (intermediateIndex2 !== startIndex && intermediateIndex2 !== lastIndex) {
            decimated.push({
              ...data[intermediateIndex2],
              x: avgX
            });
          }
        }
        if (i2 > 0 && lastIndex !== startIndex) {
          decimated.push(data[lastIndex]);
        }
        decimated.push(point);
        prevX = truncX;
        countX = 0;
        minY = maxY = y;
        minIndex = maxIndex = startIndex = i2;
      }
    }
    return decimated;
  }
  function cleanDecimatedDataset(dataset) {
    if (dataset._decimated) {
      const data = dataset._data;
      delete dataset._decimated;
      delete dataset._data;
      Object.defineProperty(dataset, "data", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: data
      });
    }
  }
  function cleanDecimatedData(chart) {
    chart.data.datasets.forEach((dataset) => {
      cleanDecimatedDataset(dataset);
    });
  }
  function getStartAndCountOfVisiblePointsSimplified(meta, points) {
    const pointCount = points.length;
    let start = 0;
    let count;
    const { iScale } = meta;
    const { min, max, minDefined, maxDefined } = iScale.getUserBounds();
    if (minDefined) {
      start = _limitValue(_lookupByKey(points, iScale.axis, min).lo, 0, pointCount - 1);
    }
    if (maxDefined) {
      count = _limitValue(_lookupByKey(points, iScale.axis, max).hi + 1, start, pointCount) - start;
    } else {
      count = pointCount - start;
    }
    return {
      start,
      count
    };
  }
  function _segments(line, target, property) {
    const segments = line.segments;
    const points = line.points;
    const tpoints = target.points;
    const parts = [];
    for (const segment of segments) {
      let { start, end } = segment;
      end = _findSegmentEnd(start, end, points);
      const bounds = _getBounds(property, points[start], points[end], segment.loop);
      if (!target.segments) {
        parts.push({
          source: segment,
          target: bounds,
          start: points[start],
          end: points[end]
        });
        continue;
      }
      const targetSegments = _boundSegments(target, bounds);
      for (const tgt of targetSegments) {
        const subBounds = _getBounds(property, tpoints[tgt.start], tpoints[tgt.end], tgt.loop);
        const fillSources = _boundSegment(segment, points, subBounds);
        for (const fillSource of fillSources) {
          parts.push({
            source: fillSource,
            target: tgt,
            start: {
              [property]: _getEdge(bounds, subBounds, "start", Math.max)
            },
            end: {
              [property]: _getEdge(bounds, subBounds, "end", Math.min)
            }
          });
        }
      }
    }
    return parts;
  }
  function _getBounds(property, first, last, loop) {
    if (loop) {
      return;
    }
    let start = first[property];
    let end = last[property];
    if (property === "angle") {
      start = _normalizeAngle(start);
      end = _normalizeAngle(end);
    }
    return {
      property,
      start,
      end
    };
  }
  function _pointsFromSegments(boundary, line) {
    const { x = null, y = null } = boundary || {};
    const linePoints = line.points;
    const points = [];
    line.segments.forEach(({ start, end }) => {
      end = _findSegmentEnd(start, end, linePoints);
      const first = linePoints[start];
      const last = linePoints[end];
      if (y !== null) {
        points.push({
          x: first.x,
          y
        });
        points.push({
          x: last.x,
          y
        });
      } else if (x !== null) {
        points.push({
          x,
          y: first.y
        });
        points.push({
          x,
          y: last.y
        });
      }
    });
    return points;
  }
  function _findSegmentEnd(start, end, points) {
    for (; end > start; end--) {
      const point = points[end];
      if (!isNaN(point.x) && !isNaN(point.y)) {
        break;
      }
    }
    return end;
  }
  function _getEdge(a, b, prop, fn) {
    if (a && b) {
      return fn(a[prop], b[prop]);
    }
    return a ? a[prop] : b ? b[prop] : 0;
  }
  function _createBoundaryLine(boundary, line) {
    let points = [];
    let _loop = false;
    if (isArray(boundary)) {
      _loop = true;
      points = boundary;
    } else {
      points = _pointsFromSegments(boundary, line);
    }
    return points.length ? new LineElement({
      points,
      options: {
        tension: 0
      },
      _loop,
      _fullLoop: _loop
    }) : null;
  }
  function _shouldApplyFill(source) {
    return source && source.fill !== false;
  }
  function _resolveTarget(sources, index2, propagate) {
    const source = sources[index2];
    let fill2 = source.fill;
    const visited = [
      index2
    ];
    let target;
    if (!propagate) {
      return fill2;
    }
    while (fill2 !== false && visited.indexOf(fill2) === -1) {
      if (!isNumberFinite(fill2)) {
        return fill2;
      }
      target = sources[fill2];
      if (!target) {
        return false;
      }
      if (target.visible) {
        return fill2;
      }
      visited.push(fill2);
      fill2 = target.fill;
    }
    return false;
  }
  function _decodeFill(line, index2, count) {
    const fill2 = parseFillOption(line);
    if (isObject(fill2)) {
      return isNaN(fill2.value) ? false : fill2;
    }
    let target = parseFloat(fill2);
    if (isNumberFinite(target) && Math.floor(target) === target) {
      return decodeTargetIndex(fill2[0], index2, target, count);
    }
    return [
      "origin",
      "start",
      "end",
      "stack",
      "shape"
    ].indexOf(fill2) >= 0 && fill2;
  }
  function decodeTargetIndex(firstCh, index2, target, count) {
    if (firstCh === "-" || firstCh === "+") {
      target = index2 + target;
    }
    if (target === index2 || target < 0 || target >= count) {
      return false;
    }
    return target;
  }
  function _getTargetPixel(fill2, scale) {
    let pixel = null;
    if (fill2 === "start") {
      pixel = scale.bottom;
    } else if (fill2 === "end") {
      pixel = scale.top;
    } else if (isObject(fill2)) {
      pixel = scale.getPixelForValue(fill2.value);
    } else if (scale.getBasePixel) {
      pixel = scale.getBasePixel();
    }
    return pixel;
  }
  function _getTargetValue(fill2, scale, startValue) {
    let value;
    if (fill2 === "start") {
      value = startValue;
    } else if (fill2 === "end") {
      value = scale.options.reverse ? scale.min : scale.max;
    } else if (isObject(fill2)) {
      value = fill2.value;
    } else {
      value = scale.getBaseValue();
    }
    return value;
  }
  function parseFillOption(line) {
    const options = line.options;
    const fillOption = options.fill;
    let fill2 = valueOrDefault(fillOption && fillOption.target, fillOption);
    if (fill2 === void 0) {
      fill2 = !!options.backgroundColor;
    }
    if (fill2 === false || fill2 === null) {
      return false;
    }
    if (fill2 === true) {
      return "origin";
    }
    return fill2;
  }
  function _buildStackLine(source) {
    const { scale, index: index2, line } = source;
    const points = [];
    const segments = line.segments;
    const sourcePoints = line.points;
    const linesBelow = getLinesBelow(scale, index2);
    linesBelow.push(_createBoundaryLine({
      x: null,
      y: scale.bottom
    }, line));
    for (let i2 = 0; i2 < segments.length; i2++) {
      const segment = segments[i2];
      for (let j = segment.start; j <= segment.end; j++) {
        addPointsBelow(points, sourcePoints[j], linesBelow);
      }
    }
    return new LineElement({
      points,
      options: {}
    });
  }
  function getLinesBelow(scale, index2) {
    const below = [];
    const metas = scale.getMatchingVisibleMetas("line");
    for (let i2 = 0; i2 < metas.length; i2++) {
      const meta = metas[i2];
      if (meta.index === index2) {
        break;
      }
      if (!meta.hidden) {
        below.unshift(meta.dataset);
      }
    }
    return below;
  }
  function addPointsBelow(points, sourcePoint, linesBelow) {
    const postponed = [];
    for (let j = 0; j < linesBelow.length; j++) {
      const line = linesBelow[j];
      const { first, last, point } = findPoint(line, sourcePoint, "x");
      if (!point || first && last) {
        continue;
      }
      if (first) {
        postponed.unshift(point);
      } else {
        points.push(point);
        if (!last) {
          break;
        }
      }
    }
    points.push(...postponed);
  }
  function findPoint(line, sourcePoint, property) {
    const point = line.interpolate(sourcePoint, property);
    if (!point) {
      return {};
    }
    const pointValue = point[property];
    const segments = line.segments;
    const linePoints = line.points;
    let first = false;
    let last = false;
    for (let i2 = 0; i2 < segments.length; i2++) {
      const segment = segments[i2];
      const firstValue = linePoints[segment.start][property];
      const lastValue = linePoints[segment.end][property];
      if (_isBetween(pointValue, firstValue, lastValue)) {
        first = pointValue === firstValue;
        last = pointValue === lastValue;
        break;
      }
    }
    return {
      first,
      last,
      point
    };
  }
  function _getTarget(source) {
    const { chart, fill: fill2, line } = source;
    if (isNumberFinite(fill2)) {
      return getLineByIndex(chart, fill2);
    }
    if (fill2 === "stack") {
      return _buildStackLine(source);
    }
    if (fill2 === "shape") {
      return true;
    }
    const boundary = computeBoundary(source);
    if (boundary instanceof simpleArc) {
      return boundary;
    }
    return _createBoundaryLine(boundary, line);
  }
  function getLineByIndex(chart, index2) {
    const meta = chart.getDatasetMeta(index2);
    const visible = meta && chart.isDatasetVisible(index2);
    return visible ? meta.dataset : null;
  }
  function computeBoundary(source) {
    const scale = source.scale || {};
    if (scale.getPointPositionForValue) {
      return computeCircularBoundary(source);
    }
    return computeLinearBoundary(source);
  }
  function computeLinearBoundary(source) {
    const { scale = {}, fill: fill2 } = source;
    const pixel = _getTargetPixel(fill2, scale);
    if (isNumberFinite(pixel)) {
      const horizontal = scale.isHorizontal();
      return {
        x: horizontal ? pixel : null,
        y: horizontal ? null : pixel
      };
    }
    return null;
  }
  function computeCircularBoundary(source) {
    const { scale, fill: fill2 } = source;
    const options = scale.options;
    const length = scale.getLabels().length;
    const start = options.reverse ? scale.max : scale.min;
    const value = _getTargetValue(fill2, scale, start);
    const target = [];
    if (options.grid.circular) {
      const center = scale.getPointPositionForValue(0, start);
      return new simpleArc({
        x: center.x,
        y: center.y,
        radius: scale.getDistanceFromCenterForValue(value)
      });
    }
    for (let i2 = 0; i2 < length; ++i2) {
      target.push(scale.getPointPositionForValue(i2, value));
    }
    return target;
  }
  function _drawfill(ctx, source, area) {
    const target = _getTarget(source);
    const { chart, index: index2, line, scale, axis } = source;
    const lineOpts = line.options;
    const fillOption = lineOpts.fill;
    const color2 = lineOpts.backgroundColor;
    const { above = color2, below = color2 } = fillOption || {};
    const meta = chart.getDatasetMeta(index2);
    const clip = getDatasetClipArea(chart, meta);
    if (target && line.points.length) {
      clipArea(ctx, clipToIndexBounds(area, meta.iScale));
      doFill(ctx, {
        line,
        target,
        above,
        below,
        area,
        scale,
        axis,
        clip
      });
      unclipArea(ctx);
    }
  }
  function clipToIndexBounds(area, iScale) {
    if (!iScale || iScale.getPointPositionForValue) {
      return area;
    }
    const p1 = iScale.getPixelForValue(iScale.min);
    const p2 = iScale.getPixelForValue(iScale.max);
    const lo = Math.min(p1, p2);
    const hi = Math.max(p1, p2);
    return iScale.isHorizontal() ? {
      ...area,
      left: Math.max(area.left, lo),
      right: Math.min(area.right, hi)
    } : {
      ...area,
      top: Math.max(area.top, lo),
      bottom: Math.min(area.bottom, hi)
    };
  }
  function doFill(ctx, cfg) {
    const { line, target, above, below, area, scale, clip } = cfg;
    const property = line._loop ? "angle" : cfg.axis;
    ctx.save();
    let fillColor = below;
    if (below !== above) {
      if (property === "x") {
        clipVertical(ctx, target, area.top);
        fill(ctx, {
          line,
          target,
          color: above,
          scale,
          property,
          clip
        });
        ctx.restore();
        ctx.save();
        clipVertical(ctx, target, area.bottom);
      } else if (property === "y") {
        clipHorizontal(ctx, target, area.left);
        fill(ctx, {
          line,
          target,
          color: below,
          scale,
          property,
          clip
        });
        ctx.restore();
        ctx.save();
        clipHorizontal(ctx, target, area.right);
        fillColor = above;
      }
    }
    fill(ctx, {
      line,
      target,
      color: fillColor,
      scale,
      property,
      clip
    });
    ctx.restore();
  }
  function clipVertical(ctx, target, clipY) {
    const { segments, points } = target;
    let first = true;
    let lineLoop = false;
    ctx.beginPath();
    for (const segment of segments) {
      const { start, end } = segment;
      const firstPoint = points[start];
      const lastPoint = points[_findSegmentEnd(start, end, points)];
      if (first) {
        ctx.moveTo(firstPoint.x, firstPoint.y);
        first = false;
      } else {
        ctx.lineTo(firstPoint.x, clipY);
        ctx.lineTo(firstPoint.x, firstPoint.y);
      }
      lineLoop = !!target.pathSegment(ctx, segment, {
        move: lineLoop
      });
      if (lineLoop) {
        ctx.closePath();
      } else {
        ctx.lineTo(lastPoint.x, clipY);
      }
    }
    ctx.lineTo(target.first().x, clipY);
    ctx.closePath();
    ctx.clip();
  }
  function clipHorizontal(ctx, target, clipX) {
    const { segments, points } = target;
    let first = true;
    let lineLoop = false;
    ctx.beginPath();
    for (const segment of segments) {
      const { start, end } = segment;
      const firstPoint = points[start];
      const lastPoint = points[_findSegmentEnd(start, end, points)];
      if (first) {
        ctx.moveTo(firstPoint.x, firstPoint.y);
        first = false;
      } else {
        ctx.lineTo(clipX, firstPoint.y);
        ctx.lineTo(firstPoint.x, firstPoint.y);
      }
      lineLoop = !!target.pathSegment(ctx, segment, {
        move: lineLoop
      });
      if (lineLoop) {
        ctx.closePath();
      } else {
        ctx.lineTo(clipX, lastPoint.y);
      }
    }
    ctx.lineTo(clipX, target.first().y);
    ctx.closePath();
    ctx.clip();
  }
  function fill(ctx, cfg) {
    const { line, target, property, color: color2, scale, clip } = cfg;
    const segments = _segments(line, target, property);
    for (const { source: src, target: tgt, start, end } of segments) {
      const { style: { backgroundColor = color2 } = {} } = src;
      const notShape = target !== true;
      ctx.save();
      ctx.fillStyle = backgroundColor;
      clipBounds(ctx, scale, clip, notShape && _getBounds(property, start, end));
      ctx.beginPath();
      const lineLoop = !!line.pathSegment(ctx, src);
      let loop;
      if (notShape) {
        if (lineLoop) {
          ctx.closePath();
        } else {
          interpolatedLineTo(ctx, target, end, property);
        }
        const targetLoop = !!target.pathSegment(ctx, tgt, {
          move: lineLoop,
          reverse: true
        });
        loop = lineLoop && targetLoop;
        if (!loop) {
          interpolatedLineTo(ctx, target, start, property);
        }
      }
      ctx.closePath();
      ctx.fill(loop ? "evenodd" : "nonzero");
      ctx.restore();
    }
  }
  function clipBounds(ctx, scale, clip, bounds) {
    const chartArea = scale.chart.chartArea;
    const { property, start, end } = bounds || {};
    if (property === "x" || property === "y") {
      let left, top, right, bottom;
      if (property === "x") {
        left = start;
        top = chartArea.top;
        right = end;
        bottom = chartArea.bottom;
      } else {
        left = chartArea.left;
        top = start;
        right = chartArea.right;
        bottom = end;
      }
      ctx.beginPath();
      if (clip) {
        left = Math.max(left, clip.left);
        right = Math.min(right, clip.right);
        top = Math.max(top, clip.top);
        bottom = Math.min(bottom, clip.bottom);
      }
      ctx.rect(left, top, right - left, bottom - top);
      ctx.clip();
    }
  }
  function interpolatedLineTo(ctx, target, point, property) {
    const interpolatedPoint = target.interpolate(point, property);
    if (interpolatedPoint) {
      ctx.lineTo(interpolatedPoint.x, interpolatedPoint.y);
    }
  }
  function calculateItemSize(boxWidth, labelFont, ctx, legendItem, _itemHeight) {
    const itemWidth = calculateItemWidth(legendItem, boxWidth, labelFont, ctx);
    const itemHeight = calculateItemHeight(_itemHeight, legendItem, labelFont.lineHeight);
    return {
      itemWidth,
      itemHeight
    };
  }
  function calculateItemWidth(legendItem, boxWidth, labelFont, ctx) {
    const legendItemText = legendItem.text;
    const textWidth = legendItemText && typeof legendItemText !== "string" ? legendItemText.reduce((width, line) => Math.max(width, ctx.measureText(line).width), 0) : ctx.measureText(legendItemText).width;
    return boxWidth + labelFont.size / 2 + textWidth;
  }
  function calculateItemHeight(_itemHeight, legendItem, fontLineHeight) {
    let itemHeight = _itemHeight;
    if (typeof legendItem.text !== "string") {
      itemHeight = calculateLegendItemHeight(legendItem, fontLineHeight);
    }
    return itemHeight;
  }
  function calculateLegendItemHeight(legendItem, fontLineHeight) {
    const labelHeight = legendItem.text ? legendItem.text.length : 0;
    return fontLineHeight * labelHeight;
  }
  function isListened(type, opts) {
    if ((type === "mousemove" || type === "mouseout") && (opts.onHover || opts.onLeave)) {
      return true;
    }
    if (opts.onClick && (type === "click" || type === "mouseup")) {
      return true;
    }
    return false;
  }
  function createTitle(chart, titleOpts) {
    const title = new Title({
      ctx: chart.ctx,
      options: titleOpts,
      chart
    });
    layouts.configure(chart, title, titleOpts);
    layouts.addBox(chart, title);
    chart.titleBlock = title;
  }
  function pushOrConcat(base, toPush) {
    if (toPush) {
      if (isArray(toPush)) {
        Array.prototype.push.apply(base, toPush);
      } else {
        base.push(toPush);
      }
    }
    return base;
  }
  function splitNewlines(str) {
    if ((typeof str === "string" || str instanceof String) && str.indexOf("\n") > -1) {
      return str.split("\n");
    }
    return str;
  }
  function createTooltipItem(chart, item) {
    const { element, datasetIndex, index: index2 } = item;
    const controller = chart.getDatasetMeta(datasetIndex).controller;
    const { label, value } = controller.getLabelAndValue(index2);
    return {
      chart,
      label,
      parsed: controller.getParsed(index2),
      raw: chart.data.datasets[datasetIndex].data[index2],
      formattedValue: value,
      dataset: controller.getDataset(),
      dataIndex: index2,
      datasetIndex,
      element
    };
  }
  function getTooltipSize(tooltip, options) {
    const ctx = tooltip.chart.ctx;
    const { body, footer, title } = tooltip;
    const { boxWidth, boxHeight } = options;
    const bodyFont = toFont(options.bodyFont);
    const titleFont = toFont(options.titleFont);
    const footerFont = toFont(options.footerFont);
    const titleLineCount = title.length;
    const footerLineCount = footer.length;
    const bodyLineItemCount = body.length;
    const padding = toPadding(options.padding);
    let height = padding.height;
    let width = 0;
    let combinedBodyLength = body.reduce((count, bodyItem) => count + bodyItem.before.length + bodyItem.lines.length + bodyItem.after.length, 0);
    combinedBodyLength += tooltip.beforeBody.length + tooltip.afterBody.length;
    if (titleLineCount) {
      height += titleLineCount * titleFont.lineHeight + (titleLineCount - 1) * options.titleSpacing + options.titleMarginBottom;
    }
    if (combinedBodyLength) {
      const bodyLineHeight = options.displayColors ? Math.max(boxHeight, bodyFont.lineHeight) : bodyFont.lineHeight;
      height += bodyLineItemCount * bodyLineHeight + (combinedBodyLength - bodyLineItemCount) * bodyFont.lineHeight + (combinedBodyLength - 1) * options.bodySpacing;
    }
    if (footerLineCount) {
      height += options.footerMarginTop + footerLineCount * footerFont.lineHeight + (footerLineCount - 1) * options.footerSpacing;
    }
    let widthPadding = 0;
    const maxLineWidth = function(line) {
      width = Math.max(width, ctx.measureText(line).width + widthPadding);
    };
    ctx.save();
    ctx.font = titleFont.string;
    each(tooltip.title, maxLineWidth);
    ctx.font = bodyFont.string;
    each(tooltip.beforeBody.concat(tooltip.afterBody), maxLineWidth);
    widthPadding = options.displayColors ? boxWidth + 2 + options.boxPadding : 0;
    each(body, (bodyItem) => {
      each(bodyItem.before, maxLineWidth);
      each(bodyItem.lines, maxLineWidth);
      each(bodyItem.after, maxLineWidth);
    });
    widthPadding = 0;
    ctx.font = footerFont.string;
    each(tooltip.footer, maxLineWidth);
    ctx.restore();
    width += padding.width;
    return {
      width,
      height
    };
  }
  function determineYAlign(chart, size) {
    const { y, height } = size;
    if (y < height / 2) {
      return "top";
    } else if (y > chart.height - height / 2) {
      return "bottom";
    }
    return "center";
  }
  function doesNotFitWithAlign(xAlign, chart, options, size) {
    const { x, width } = size;
    const caret = options.caretSize + options.caretPadding;
    if (xAlign === "left" && x + width + caret > chart.width) {
      return true;
    }
    if (xAlign === "right" && x - width - caret < 0) {
      return true;
    }
  }
  function determineXAlign(chart, options, size, yAlign) {
    const { x, width } = size;
    const { width: chartWidth, chartArea: { left, right } } = chart;
    let xAlign = "center";
    if (yAlign === "center") {
      xAlign = x <= (left + right) / 2 ? "left" : "right";
    } else if (x <= width / 2) {
      xAlign = "left";
    } else if (x >= chartWidth - width / 2) {
      xAlign = "right";
    }
    if (doesNotFitWithAlign(xAlign, chart, options, size)) {
      xAlign = "center";
    }
    return xAlign;
  }
  function determineAlignment(chart, options, size) {
    const yAlign = size.yAlign || options.yAlign || determineYAlign(chart, size);
    return {
      xAlign: size.xAlign || options.xAlign || determineXAlign(chart, options, size, yAlign),
      yAlign
    };
  }
  function alignX(size, xAlign) {
    let { x, width } = size;
    if (xAlign === "right") {
      x -= width;
    } else if (xAlign === "center") {
      x -= width / 2;
    }
    return x;
  }
  function alignY(size, yAlign, paddingAndSize) {
    let { y, height } = size;
    if (yAlign === "top") {
      y += paddingAndSize;
    } else if (yAlign === "bottom") {
      y -= height + paddingAndSize;
    } else {
      y -= height / 2;
    }
    return y;
  }
  function getBackgroundPoint(options, size, alignment, chart) {
    const { caretSize, caretPadding, cornerRadius } = options;
    const { xAlign, yAlign } = alignment;
    const paddingAndSize = caretSize + caretPadding;
    const { topLeft, topRight, bottomLeft, bottomRight } = toTRBLCorners(cornerRadius);
    let x = alignX(size, xAlign);
    const y = alignY(size, yAlign, paddingAndSize);
    if (yAlign === "center") {
      if (xAlign === "left") {
        x += paddingAndSize;
      } else if (xAlign === "right") {
        x -= paddingAndSize;
      }
    } else if (xAlign === "left") {
      x -= Math.max(topLeft, bottomLeft) + caretSize;
    } else if (xAlign === "right") {
      x += Math.max(topRight, bottomRight) + caretSize;
    }
    return {
      x: _limitValue(x, 0, chart.width - size.width),
      y: _limitValue(y, 0, chart.height - size.height)
    };
  }
  function getAlignedX(tooltip, align, options) {
    const padding = toPadding(options.padding);
    return align === "center" ? tooltip.x + tooltip.width / 2 : align === "right" ? tooltip.x + tooltip.width - padding.right : tooltip.x + padding.left;
  }
  function getBeforeAfterBodyLines(callback2) {
    return pushOrConcat([], splitNewlines(callback2));
  }
  function createTooltipContext(parent, tooltip, tooltipItems) {
    return createContext(parent, {
      tooltip,
      tooltipItems,
      type: "tooltip"
    });
  }
  function overrideCallbacks(callbacks, context) {
    const override = context && context.dataset && context.dataset.tooltip && context.dataset.tooltip.callbacks;
    return override ? callbacks.override(override) : callbacks;
  }
  function invokeCallbackWithFallback(callbacks, name, ctx, arg) {
    const result = callbacks[name].call(ctx, arg);
    if (typeof result === "undefined") {
      return defaultCallbacks[name].call(ctx, arg);
    }
    return result;
  }
  function findOrAddLabel(labels, raw, index2, addedLabels) {
    const first = labels.indexOf(raw);
    if (first === -1) {
      return addIfString(labels, raw, index2, addedLabels);
    }
    const last = labels.lastIndexOf(raw);
    return first !== last ? index2 : first;
  }
  function _getLabelForValue(value) {
    const labels = this.getLabels();
    if (value >= 0 && value < labels.length) {
      return labels[value];
    }
    return value;
  }
  function generateTicks$1(generationOptions, dataRange) {
    const ticks = [];
    const MIN_SPACING = 1e-14;
    const { bounds, step, min, max, precision, count, maxTicks, maxDigits, includeBounds } = generationOptions;
    const unit = step || 1;
    const maxSpaces = maxTicks - 1;
    const { min: rmin, max: rmax } = dataRange;
    const minDefined = !isNullOrUndef(min);
    const maxDefined = !isNullOrUndef(max);
    const countDefined = !isNullOrUndef(count);
    const minSpacing = (rmax - rmin) / (maxDigits + 1);
    let spacing = niceNum((rmax - rmin) / maxSpaces / unit) * unit;
    let factor, niceMin, niceMax, numSpaces;
    if (spacing < MIN_SPACING && !minDefined && !maxDefined) {
      return [
        {
          value: rmin
        },
        {
          value: rmax
        }
      ];
    }
    numSpaces = Math.ceil(rmax / spacing) - Math.floor(rmin / spacing);
    if (numSpaces > maxSpaces) {
      spacing = niceNum(numSpaces * spacing / maxSpaces / unit) * unit;
    }
    if (!isNullOrUndef(precision)) {
      factor = Math.pow(10, precision);
      spacing = Math.ceil(spacing * factor) / factor;
    }
    if (bounds === "ticks") {
      const spacingFactor = Math.pow(10, _decimalPlaces(spacing));
      niceMin = Math.round(Math.floor(rmin / spacing) * spacing * spacingFactor) / spacingFactor;
      niceMax = Math.round(Math.ceil(rmax / spacing) * spacing * spacingFactor) / spacingFactor;
    } else {
      niceMin = rmin;
      niceMax = rmax;
    }
    if (minDefined && maxDefined && step && almostWhole((max - min) / step, spacing / 1e3)) {
      numSpaces = Math.round(Math.min((max - min) / spacing, maxTicks));
      spacing = (max - min) / numSpaces;
      niceMin = min;
      niceMax = max;
    } else if (countDefined) {
      niceMin = minDefined ? min : niceMin;
      niceMax = maxDefined ? max : niceMax;
      numSpaces = count - 1;
      spacing = (niceMax - niceMin) / numSpaces;
    } else {
      numSpaces = (niceMax - niceMin) / spacing;
      if (almostEquals(numSpaces, Math.round(numSpaces), spacing / 1e3)) {
        numSpaces = Math.round(numSpaces);
      } else {
        numSpaces = Math.ceil(numSpaces);
      }
    }
    const decimalPlaces = Math.max(_decimalPlaces(spacing), _decimalPlaces(niceMin));
    factor = Math.pow(10, isNullOrUndef(precision) ? decimalPlaces : precision);
    niceMin = Math.round(niceMin * factor) / factor;
    niceMax = Math.round(niceMax * factor) / factor;
    let j = 0;
    if (minDefined) {
      if (includeBounds && niceMin !== min) {
        ticks.push({
          value: min
        });
        if (niceMin < min) {
          j++;
        }
        if (almostEquals(Math.round((niceMin + j * spacing) * factor) / factor, min, relativeLabelSize(min, minSpacing, generationOptions))) {
          j++;
        }
      } else if (niceMin < min) {
        j++;
      }
    }
    for (; j < numSpaces; ++j) {
      const tickValue = Math.round((niceMin + j * spacing) * factor) / factor;
      if (maxDefined && tickValue > max) {
        break;
      }
      ticks.push({
        value: tickValue
      });
    }
    if (maxDefined && includeBounds && niceMax !== max) {
      if (ticks.length && almostEquals(ticks[ticks.length - 1].value, max, relativeLabelSize(max, minSpacing, generationOptions))) {
        ticks[ticks.length - 1].value = max;
      } else {
        ticks.push({
          value: max
        });
      }
    } else if (!maxDefined || niceMax === max) {
      ticks.push({
        value: niceMax
      });
    }
    return ticks;
  }
  function relativeLabelSize(value, minSpacing, { horizontal, minRotation }) {
    const rad = toRadians(minRotation);
    const ratio = (horizontal ? Math.sin(rad) : Math.cos(rad)) || 1e-3;
    const length = 0.75 * minSpacing * ("" + value).length;
    return Math.min(minSpacing / ratio, length);
  }
  function isMajor(tickVal) {
    const remain = tickVal / Math.pow(10, log10Floor(tickVal));
    return remain === 1;
  }
  function steps(min, max, rangeExp) {
    const rangeStep = Math.pow(10, rangeExp);
    const start = Math.floor(min / rangeStep);
    const end = Math.ceil(max / rangeStep);
    return end - start;
  }
  function startExp(min, max) {
    const range = max - min;
    let rangeExp = log10Floor(range);
    while (steps(min, max, rangeExp) > 10) {
      rangeExp++;
    }
    while (steps(min, max, rangeExp) < 10) {
      rangeExp--;
    }
    return Math.min(rangeExp, log10Floor(min));
  }
  function generateTicks(generationOptions, { min, max }) {
    min = finiteOrDefault(generationOptions.min, min);
    const ticks = [];
    const minExp = log10Floor(min);
    let exp = startExp(min, max);
    let precision = exp < 0 ? Math.pow(10, Math.abs(exp)) : 1;
    const stepSize = Math.pow(10, exp);
    const base = minExp > exp ? Math.pow(10, minExp) : 0;
    const start = Math.round((min - base) * precision) / precision;
    const offset = Math.floor((min - base) / stepSize / 10) * stepSize * 10;
    let significand = Math.floor((start - offset) / Math.pow(10, exp));
    let value = finiteOrDefault(generationOptions.min, Math.round((base + offset + significand * Math.pow(10, exp)) * precision) / precision);
    while (value < max) {
      ticks.push({
        value,
        major: isMajor(value),
        significand
      });
      if (significand >= 10) {
        significand = significand < 15 ? 15 : 20;
      } else {
        significand++;
      }
      if (significand >= 20) {
        exp++;
        significand = 2;
        precision = exp >= 0 ? 1 : precision;
      }
      value = Math.round((base + offset + significand * Math.pow(10, exp)) * precision) / precision;
    }
    const lastTick = finiteOrDefault(generationOptions.max, value);
    ticks.push({
      value: lastTick,
      major: isMajor(lastTick),
      significand
    });
    return ticks;
  }
  function getTickBackdropHeight(opts) {
    const tickOpts = opts.ticks;
    if (tickOpts.display && opts.display) {
      const padding = toPadding(tickOpts.backdropPadding);
      return valueOrDefault(tickOpts.font && tickOpts.font.size, defaults.font.size) + padding.height;
    }
    return 0;
  }
  function measureLabelSize(ctx, font, label) {
    label = isArray(label) ? label : [
      label
    ];
    return {
      w: _longestText(ctx, font.string, label),
      h: label.length * font.lineHeight
    };
  }
  function determineLimits(angle, pos, size, min, max) {
    if (angle === min || angle === max) {
      return {
        start: pos - size / 2,
        end: pos + size / 2
      };
    } else if (angle < min || angle > max) {
      return {
        start: pos - size,
        end: pos
      };
    }
    return {
      start: pos,
      end: pos + size
    };
  }
  function fitWithPointLabels(scale) {
    const orig = {
      l: scale.left + scale._padding.left,
      r: scale.right - scale._padding.right,
      t: scale.top + scale._padding.top,
      b: scale.bottom - scale._padding.bottom
    };
    const limits = Object.assign({}, orig);
    const labelSizes = [];
    const padding = [];
    const valueCount = scale._pointLabels.length;
    const pointLabelOpts = scale.options.pointLabels;
    const additionalAngle = pointLabelOpts.centerPointLabels ? PI / valueCount : 0;
    for (let i2 = 0; i2 < valueCount; i2++) {
      const opts = pointLabelOpts.setContext(scale.getPointLabelContext(i2));
      padding[i2] = opts.padding;
      const pointPosition = scale.getPointPosition(i2, scale.drawingArea + padding[i2], additionalAngle);
      const plFont = toFont(opts.font);
      const textSize = measureLabelSize(scale.ctx, plFont, scale._pointLabels[i2]);
      labelSizes[i2] = textSize;
      const angleRadians = _normalizeAngle(scale.getIndexAngle(i2) + additionalAngle);
      const angle = Math.round(toDegrees(angleRadians));
      const hLimits = determineLimits(angle, pointPosition.x, textSize.w, 0, 180);
      const vLimits = determineLimits(angle, pointPosition.y, textSize.h, 90, 270);
      updateLimits(limits, orig, angleRadians, hLimits, vLimits);
    }
    scale.setCenterPoint(orig.l - limits.l, limits.r - orig.r, orig.t - limits.t, limits.b - orig.b);
    scale._pointLabelItems = buildPointLabelItems(scale, labelSizes, padding);
  }
  function updateLimits(limits, orig, angle, hLimits, vLimits) {
    const sin = Math.abs(Math.sin(angle));
    const cos = Math.abs(Math.cos(angle));
    let x = 0;
    let y = 0;
    if (hLimits.start < orig.l) {
      x = (orig.l - hLimits.start) / sin;
      limits.l = Math.min(limits.l, orig.l - x);
    } else if (hLimits.end > orig.r) {
      x = (hLimits.end - orig.r) / sin;
      limits.r = Math.max(limits.r, orig.r + x);
    }
    if (vLimits.start < orig.t) {
      y = (orig.t - vLimits.start) / cos;
      limits.t = Math.min(limits.t, orig.t - y);
    } else if (vLimits.end > orig.b) {
      y = (vLimits.end - orig.b) / cos;
      limits.b = Math.max(limits.b, orig.b + y);
    }
  }
  function createPointLabelItem(scale, index2, itemOpts) {
    const outerDistance = scale.drawingArea;
    const { extra, additionalAngle, padding, size } = itemOpts;
    const pointLabelPosition = scale.getPointPosition(index2, outerDistance + extra + padding, additionalAngle);
    const angle = Math.round(toDegrees(_normalizeAngle(pointLabelPosition.angle + HALF_PI)));
    const y = yForAngle(pointLabelPosition.y, size.h, angle);
    const textAlign = getTextAlignForAngle(angle);
    const left = leftForTextAlign(pointLabelPosition.x, size.w, textAlign);
    return {
      visible: true,
      x: pointLabelPosition.x,
      y,
      textAlign,
      left,
      top: y,
      right: left + size.w,
      bottom: y + size.h
    };
  }
  function isNotOverlapped(item, area) {
    if (!area) {
      return true;
    }
    const { left, top, right, bottom } = item;
    const apexesInArea = _isPointInArea({
      x: left,
      y: top
    }, area) || _isPointInArea({
      x: left,
      y: bottom
    }, area) || _isPointInArea({
      x: right,
      y: top
    }, area) || _isPointInArea({
      x: right,
      y: bottom
    }, area);
    return !apexesInArea;
  }
  function buildPointLabelItems(scale, labelSizes, padding) {
    const items = [];
    const valueCount = scale._pointLabels.length;
    const opts = scale.options;
    const { centerPointLabels, display } = opts.pointLabels;
    const itemOpts = {
      extra: getTickBackdropHeight(opts) / 2,
      additionalAngle: centerPointLabels ? PI / valueCount : 0
    };
    let area;
    for (let i2 = 0; i2 < valueCount; i2++) {
      itemOpts.padding = padding[i2];
      itemOpts.size = labelSizes[i2];
      const item = createPointLabelItem(scale, i2, itemOpts);
      items.push(item);
      if (display === "auto") {
        item.visible = isNotOverlapped(item, area);
        if (item.visible) {
          area = item;
        }
      }
    }
    return items;
  }
  function getTextAlignForAngle(angle) {
    if (angle === 0 || angle === 180) {
      return "center";
    } else if (angle < 180) {
      return "left";
    }
    return "right";
  }
  function leftForTextAlign(x, w, align) {
    if (align === "right") {
      x -= w;
    } else if (align === "center") {
      x -= w / 2;
    }
    return x;
  }
  function yForAngle(y, h, angle) {
    if (angle === 90 || angle === 270) {
      y -= h / 2;
    } else if (angle > 270 || angle < 90) {
      y -= h;
    }
    return y;
  }
  function drawPointLabelBox(ctx, opts, item) {
    const { left, top, right, bottom } = item;
    const { backdropColor } = opts;
    if (!isNullOrUndef(backdropColor)) {
      const borderRadius = toTRBLCorners(opts.borderRadius);
      const padding = toPadding(opts.backdropPadding);
      ctx.fillStyle = backdropColor;
      const backdropLeft = left - padding.left;
      const backdropTop = top - padding.top;
      const backdropWidth = right - left + padding.width;
      const backdropHeight = bottom - top + padding.height;
      if (Object.values(borderRadius).some((v) => v !== 0)) {
        ctx.beginPath();
        addRoundedRectPath(ctx, {
          x: backdropLeft,
          y: backdropTop,
          w: backdropWidth,
          h: backdropHeight,
          radius: borderRadius
        });
        ctx.fill();
      } else {
        ctx.fillRect(backdropLeft, backdropTop, backdropWidth, backdropHeight);
      }
    }
  }
  function drawPointLabels(scale, labelCount) {
    const { ctx, options: { pointLabels } } = scale;
    for (let i2 = labelCount - 1; i2 >= 0; i2--) {
      const item = scale._pointLabelItems[i2];
      if (!item.visible) {
        continue;
      }
      const optsAtIndex = pointLabels.setContext(scale.getPointLabelContext(i2));
      drawPointLabelBox(ctx, optsAtIndex, item);
      const plFont = toFont(optsAtIndex.font);
      const { x, y, textAlign } = item;
      renderText(ctx, scale._pointLabels[i2], x, y + plFont.lineHeight / 2, plFont, {
        color: optsAtIndex.color,
        textAlign,
        textBaseline: "middle"
      });
    }
  }
  function pathRadiusLine(scale, radius, circular, labelCount) {
    const { ctx } = scale;
    if (circular) {
      ctx.arc(scale.xCenter, scale.yCenter, radius, 0, TAU);
    } else {
      let pointPosition = scale.getPointPosition(0, radius);
      ctx.moveTo(pointPosition.x, pointPosition.y);
      for (let i2 = 1; i2 < labelCount; i2++) {
        pointPosition = scale.getPointPosition(i2, radius);
        ctx.lineTo(pointPosition.x, pointPosition.y);
      }
    }
  }
  function drawRadiusLine(scale, gridLineOpts, radius, labelCount, borderOpts) {
    const ctx = scale.ctx;
    const circular = gridLineOpts.circular;
    const { color: color2, lineWidth } = gridLineOpts;
    if (!circular && !labelCount || !color2 || !lineWidth || radius < 0) {
      return;
    }
    ctx.save();
    ctx.strokeStyle = color2;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(borderOpts.dash || []);
    ctx.lineDashOffset = borderOpts.dashOffset;
    ctx.beginPath();
    pathRadiusLine(scale, radius, circular, labelCount);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  function createPointLabelContext(parent, index2, label) {
    return createContext(parent, {
      label,
      index: index2,
      type: "pointLabel"
    });
  }
  function sorter(a, b) {
    return a - b;
  }
  function parse2(scale, input) {
    if (isNullOrUndef(input)) {
      return null;
    }
    const adapter = scale._adapter;
    const { parser, round: round2, isoWeekday } = scale._parseOpts;
    let value = input;
    if (typeof parser === "function") {
      value = parser(value);
    }
    if (!isNumberFinite(value)) {
      value = typeof parser === "string" ? adapter.parse(value, parser) : adapter.parse(value);
    }
    if (value === null) {
      return null;
    }
    if (round2) {
      value = round2 === "week" && (isNumber(isoWeekday) || isoWeekday === true) ? adapter.startOf(value, "isoWeek", isoWeekday) : adapter.startOf(value, round2);
    }
    return +value;
  }
  function determineUnitForAutoTicks(minUnit, min, max, capacity) {
    const ilen = UNITS.length;
    for (let i2 = UNITS.indexOf(minUnit); i2 < ilen - 1; ++i2) {
      const interval = INTERVALS[UNITS[i2]];
      const factor = interval.steps ? interval.steps : Number.MAX_SAFE_INTEGER;
      if (interval.common && Math.ceil((max - min) / (factor * interval.size)) <= capacity) {
        return UNITS[i2];
      }
    }
    return UNITS[ilen - 1];
  }
  function determineUnitForFormatting(scale, numTicks, minUnit, min, max) {
    for (let i2 = UNITS.length - 1; i2 >= UNITS.indexOf(minUnit); i2--) {
      const unit = UNITS[i2];
      if (INTERVALS[unit].common && scale._adapter.diff(max, min, unit) >= numTicks - 1) {
        return unit;
      }
    }
    return UNITS[minUnit ? UNITS.indexOf(minUnit) : 0];
  }
  function determineMajorUnit(unit) {
    for (let i2 = UNITS.indexOf(unit) + 1, ilen = UNITS.length; i2 < ilen; ++i2) {
      if (INTERVALS[UNITS[i2]].common) {
        return UNITS[i2];
      }
    }
  }
  function addTick(ticks, time, timestamps) {
    if (!timestamps) {
      ticks[time] = true;
    } else if (timestamps.length) {
      const { lo, hi } = _lookup(timestamps, time);
      const timestamp = timestamps[lo] >= time ? timestamps[lo] : timestamps[hi];
      ticks[timestamp] = true;
    }
  }
  function setMajorTicks(scale, ticks, map4, majorUnit) {
    const adapter = scale._adapter;
    const first = +adapter.startOf(ticks[0].value, majorUnit);
    const last = ticks[ticks.length - 1].value;
    let major, index2;
    for (major = first; major <= last; major = +adapter.add(major, 1, majorUnit)) {
      index2 = map4[major];
      if (index2 >= 0) {
        ticks[index2].major = true;
      }
    }
    return ticks;
  }
  function ticksFromTimestamps(scale, values, majorUnit) {
    const ticks = [];
    const map4 = {};
    const ilen = values.length;
    let i2, value;
    for (i2 = 0; i2 < ilen; ++i2) {
      value = values[i2];
      map4[value] = i2;
      ticks.push({
        value,
        major: false
      });
    }
    return ilen === 0 || !majorUnit ? ticks : setMajorTicks(scale, ticks, map4, majorUnit);
  }
  function interpolate2(table, val, reverse) {
    let lo = 0;
    let hi = table.length - 1;
    let prevSource, nextSource, prevTarget, nextTarget;
    if (reverse) {
      if (val >= table[lo].pos && val <= table[hi].pos) {
        ({ lo, hi } = _lookupByKey(table, "pos", val));
      }
      ({ pos: prevSource, time: prevTarget } = table[lo]);
      ({ pos: nextSource, time: nextTarget } = table[hi]);
    } else {
      if (val >= table[lo].time && val <= table[hi].time) {
        ({ lo, hi } = _lookupByKey(table, "time", val));
      }
      ({ time: prevSource, pos: prevTarget } = table[lo]);
      ({ time: nextSource, pos: nextTarget } = table[hi]);
    }
    const span = nextSource - prevSource;
    return span ? prevTarget + (nextTarget - prevTarget) * (val - prevSource) / span : prevTarget;
  }
  var Animator, animator, transparent, interpolators, Animation, Animations, isDirectUpdateMode, cloneIfNotShared, createStack, DatasetController, BarController, BubbleController, DoughnutController, LineController, PolarAreaController, PieController, RadarController, ScatterController, controllers, DateAdapterBase, adapters, Interaction, STATIC_POSITIONS, layouts, BasePlatform, BasicPlatform, EXPANDO_KEY, EVENT_TYPES, isNullOrEmpty, eventListenerOptions, drpListeningCharts, oldDevicePixelRatio, DomPlatform, Element, reverseAlign, offsetFromEdge, getTicksLimit, Scale, TypedRegistry, Registry, registry, PluginService, keyCache, keysCached, addIfFound, Config, hasFunction, version, KNOWN_POSITIONS, instances, getChart, Chart, ArcElement, usePath2D, LineElement, PointElement, BarElement, elements, BORDER_COLORS, BACKGROUND_COLORS, plugin_colors, plugin_decimation, simpleArc, index, getBoxSize, itemsEqual, Legend, plugin_legend, Title, plugin_title, map3, plugin_subtitle, positioners, defaultCallbacks, Tooltip, plugin_tooltip, plugins, addIfString, validIndex, CategoryScale, LinearScaleBase, LinearScale, log10Floor, changeExponent, LogarithmicScale, RadialLinearScale, INTERVALS, UNITS, TimeScale, TimeSeriesScale, scales, registerables;
  var init_chart = __esm({
    "node_modules/chart.js/dist/chart.js"() {
      init_helpers_dataset();
      Animator = class {
        constructor() {
          this._request = null;
          this._charts = /* @__PURE__ */ new Map();
          this._running = false;
          this._lastDate = void 0;
        }
        _notify(chart, anims, date, type) {
          const callbacks = anims.listeners[type];
          const numSteps = anims.duration;
          callbacks.forEach((fn) => fn({
            chart,
            initial: anims.initial,
            numSteps,
            currentStep: Math.min(date - anims.start, numSteps)
          }));
        }
        _refresh() {
          if (this._request) {
            return;
          }
          this._running = true;
          this._request = requestAnimFrame.call(window, () => {
            this._update();
            this._request = null;
            if (this._running) {
              this._refresh();
            }
          });
        }
        _update(date = Date.now()) {
          let remaining = 0;
          this._charts.forEach((anims, chart) => {
            if (!anims.running || !anims.items.length) {
              return;
            }
            const items = anims.items;
            let i2 = items.length - 1;
            let draw2 = false;
            let item;
            for (; i2 >= 0; --i2) {
              item = items[i2];
              if (item._active) {
                if (item._total > anims.duration) {
                  anims.duration = item._total;
                }
                item.tick(date);
                draw2 = true;
              } else {
                items[i2] = items[items.length - 1];
                items.pop();
              }
            }
            if (draw2) {
              chart.draw();
              this._notify(chart, anims, date, "progress");
            }
            if (!items.length) {
              anims.running = false;
              this._notify(chart, anims, date, "complete");
              anims.initial = false;
            }
            remaining += items.length;
          });
          this._lastDate = date;
          if (remaining === 0) {
            this._running = false;
          }
        }
        _getAnims(chart) {
          const charts = this._charts;
          let anims = charts.get(chart);
          if (!anims) {
            anims = {
              running: false,
              initial: true,
              items: [],
              listeners: {
                complete: [],
                progress: []
              }
            };
            charts.set(chart, anims);
          }
          return anims;
        }
        listen(chart, event, cb) {
          this._getAnims(chart).listeners[event].push(cb);
        }
        add(chart, items) {
          if (!items || !items.length) {
            return;
          }
          this._getAnims(chart).items.push(...items);
        }
        has(chart) {
          return this._getAnims(chart).items.length > 0;
        }
        start(chart) {
          const anims = this._charts.get(chart);
          if (!anims) {
            return;
          }
          anims.running = true;
          anims.start = Date.now();
          anims.duration = anims.items.reduce((acc, cur) => Math.max(acc, cur._duration), 0);
          this._refresh();
        }
        running(chart) {
          if (!this._running) {
            return false;
          }
          const anims = this._charts.get(chart);
          if (!anims || !anims.running || !anims.items.length) {
            return false;
          }
          return true;
        }
        stop(chart) {
          const anims = this._charts.get(chart);
          if (!anims || !anims.items.length) {
            return;
          }
          const items = anims.items;
          let i2 = items.length - 1;
          for (; i2 >= 0; --i2) {
            items[i2].cancel();
          }
          anims.items = [];
          this._notify(chart, anims, Date.now(), "complete");
        }
        remove(chart) {
          return this._charts.delete(chart);
        }
      };
      animator = /* @__PURE__ */ new Animator();
      transparent = "transparent";
      interpolators = {
        boolean(from, to, factor) {
          return factor > 0.5 ? to : from;
        },
        color(from, to, factor) {
          const c0 = color(from || transparent);
          const c1 = c0.valid && color(to || transparent);
          return c1 && c1.valid ? c1.mix(c0, factor).hexString() : to;
        },
        number(from, to, factor) {
          return from + (to - from) * factor;
        }
      };
      Animation = class {
        constructor(cfg, target, prop, to) {
          const currentValue = target[prop];
          to = resolve([
            cfg.to,
            to,
            currentValue,
            cfg.from
          ]);
          const from = resolve([
            cfg.from,
            currentValue,
            to
          ]);
          this._active = true;
          this._fn = cfg.fn || interpolators[cfg.type || typeof from];
          this._easing = effects[cfg.easing] || effects.linear;
          this._start = Math.floor(Date.now() + (cfg.delay || 0));
          this._duration = this._total = Math.floor(cfg.duration);
          this._loop = !!cfg.loop;
          this._target = target;
          this._prop = prop;
          this._from = from;
          this._to = to;
          this._promises = void 0;
        }
        active() {
          return this._active;
        }
        update(cfg, to, date) {
          if (this._active) {
            this._notify(false);
            const currentValue = this._target[this._prop];
            const elapsed = date - this._start;
            const remain = this._duration - elapsed;
            this._start = date;
            this._duration = Math.floor(Math.max(remain, cfg.duration));
            this._total += elapsed;
            this._loop = !!cfg.loop;
            this._to = resolve([
              cfg.to,
              to,
              currentValue,
              cfg.from
            ]);
            this._from = resolve([
              cfg.from,
              currentValue,
              to
            ]);
          }
        }
        cancel() {
          if (this._active) {
            this.tick(Date.now());
            this._active = false;
            this._notify(false);
          }
        }
        tick(date) {
          const elapsed = date - this._start;
          const duration = this._duration;
          const prop = this._prop;
          const from = this._from;
          const loop = this._loop;
          const to = this._to;
          let factor;
          this._active = from !== to && (loop || elapsed < duration);
          if (!this._active) {
            this._target[prop] = to;
            this._notify(true);
            return;
          }
          if (elapsed < 0) {
            this._target[prop] = from;
            return;
          }
          factor = elapsed / duration % 2;
          factor = loop && factor > 1 ? 2 - factor : factor;
          factor = this._easing(Math.min(1, Math.max(0, factor)));
          this._target[prop] = this._fn(from, to, factor);
        }
        wait() {
          const promises = this._promises || (this._promises = []);
          return new Promise((res, rej) => {
            promises.push({
              res,
              rej
            });
          });
        }
        _notify(resolved) {
          const method = resolved ? "res" : "rej";
          const promises = this._promises || [];
          for (let i2 = 0; i2 < promises.length; i2++) {
            promises[i2][method]();
          }
        }
      };
      Animations = class {
        constructor(chart, config) {
          this._chart = chart;
          this._properties = /* @__PURE__ */ new Map();
          this.configure(config);
        }
        configure(config) {
          if (!isObject(config)) {
            return;
          }
          const animationOptions = Object.keys(defaults.animation);
          const animatedProps = this._properties;
          Object.getOwnPropertyNames(config).forEach((key) => {
            const cfg = config[key];
            if (!isObject(cfg)) {
              return;
            }
            const resolved = {};
            for (const option of animationOptions) {
              resolved[option] = cfg[option];
            }
            (isArray(cfg.properties) && cfg.properties || [
              key
            ]).forEach((prop) => {
              if (prop === key || !animatedProps.has(prop)) {
                animatedProps.set(prop, resolved);
              }
            });
          });
        }
        _animateOptions(target, values) {
          const newOptions = values.options;
          const options = resolveTargetOptions(target, newOptions);
          if (!options) {
            return [];
          }
          const animations = this._createAnimations(options, newOptions);
          if (newOptions.$shared) {
            awaitAll(target.options.$animations, newOptions).then(() => {
              target.options = newOptions;
            }, () => {
            });
          }
          return animations;
        }
        _createAnimations(target, values) {
          const animatedProps = this._properties;
          const animations = [];
          const running = target.$animations || (target.$animations = {});
          const props = Object.keys(values);
          const date = Date.now();
          let i2;
          for (i2 = props.length - 1; i2 >= 0; --i2) {
            const prop = props[i2];
            if (prop.charAt(0) === "$") {
              continue;
            }
            if (prop === "options") {
              animations.push(...this._animateOptions(target, values));
              continue;
            }
            const value = values[prop];
            let animation = running[prop];
            const cfg = animatedProps.get(prop);
            if (animation) {
              if (cfg && animation.active()) {
                animation.update(cfg, value, date);
                continue;
              } else {
                animation.cancel();
              }
            }
            if (!cfg || !cfg.duration) {
              target[prop] = value;
              continue;
            }
            running[prop] = animation = new Animation(cfg, target, prop, value);
            animations.push(animation);
          }
          return animations;
        }
        update(target, values) {
          if (this._properties.size === 0) {
            Object.assign(target, values);
            return;
          }
          const animations = this._createAnimations(target, values);
          if (animations.length) {
            animator.add(this._chart, animations);
            return true;
          }
        }
      };
      isDirectUpdateMode = (mode) => mode === "reset" || mode === "none";
      cloneIfNotShared = (cached, shared) => shared ? cached : Object.assign({}, cached);
      createStack = (canStack, meta, chart) => canStack && !meta.hidden && meta._stacked && {
        keys: getSortedDatasetIndices(chart, true),
        values: null
      };
      DatasetController = class {
        static defaults = {};
        static datasetElementType = null;
        static dataElementType = null;
        constructor(chart, datasetIndex) {
          this.chart = chart;
          this._ctx = chart.ctx;
          this.index = datasetIndex;
          this._cachedDataOpts = {};
          this._cachedMeta = this.getMeta();
          this._type = this._cachedMeta.type;
          this.options = void 0;
          this._parsing = false;
          this._data = void 0;
          this._objectData = void 0;
          this._sharedOptions = void 0;
          this._drawStart = void 0;
          this._drawCount = void 0;
          this.enableOptionSharing = false;
          this.supportsDecimation = false;
          this.$context = void 0;
          this._syncList = [];
          this.datasetElementType = new.target.datasetElementType;
          this.dataElementType = new.target.dataElementType;
          this.initialize();
        }
        initialize() {
          const meta = this._cachedMeta;
          this.configure();
          this.linkScales();
          meta._stacked = isStacked(meta.vScale, meta);
          this.addElements();
          if (this.options.fill && !this.chart.isPluginEnabled("filler")) {
            console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options");
          }
        }
        updateIndex(datasetIndex) {
          if (this.index !== datasetIndex) {
            clearStacks(this._cachedMeta);
          }
          this.index = datasetIndex;
        }
        linkScales() {
          const chart = this.chart;
          const meta = this._cachedMeta;
          const dataset = this.getDataset();
          const chooseId = (axis, x, y, r) => axis === "x" ? x : axis === "r" ? r : y;
          const xid = meta.xAxisID = valueOrDefault(dataset.xAxisID, getFirstScaleId(chart, "x"));
          const yid = meta.yAxisID = valueOrDefault(dataset.yAxisID, getFirstScaleId(chart, "y"));
          const rid = meta.rAxisID = valueOrDefault(dataset.rAxisID, getFirstScaleId(chart, "r"));
          const indexAxis = meta.indexAxis;
          const iid = meta.iAxisID = chooseId(indexAxis, xid, yid, rid);
          const vid = meta.vAxisID = chooseId(indexAxis, yid, xid, rid);
          meta.xScale = this.getScaleForId(xid);
          meta.yScale = this.getScaleForId(yid);
          meta.rScale = this.getScaleForId(rid);
          meta.iScale = this.getScaleForId(iid);
          meta.vScale = this.getScaleForId(vid);
        }
        getDataset() {
          return this.chart.data.datasets[this.index];
        }
        getMeta() {
          return this.chart.getDatasetMeta(this.index);
        }
        getScaleForId(scaleID) {
          return this.chart.scales[scaleID];
        }
        _getOtherScale(scale) {
          const meta = this._cachedMeta;
          return scale === meta.iScale ? meta.vScale : meta.iScale;
        }
        reset() {
          this._update("reset");
        }
        _destroy() {
          const meta = this._cachedMeta;
          if (this._data) {
            unlistenArrayEvents(this._data, this);
          }
          if (meta._stacked) {
            clearStacks(meta);
          }
        }
        _dataCheck() {
          const dataset = this.getDataset();
          const data = dataset.data || (dataset.data = []);
          const _data = this._data;
          if (isObject(data)) {
            const meta = this._cachedMeta;
            this._data = convertObjectDataToArray(data, meta);
          } else if (_data !== data) {
            if (_data) {
              unlistenArrayEvents(_data, this);
              const meta = this._cachedMeta;
              clearStacks(meta);
              meta._parsed = [];
            }
            if (data && Object.isExtensible(data)) {
              listenArrayEvents(data, this);
            }
            this._syncList = [];
            this._data = data;
          }
        }
        addElements() {
          const meta = this._cachedMeta;
          this._dataCheck();
          if (this.datasetElementType) {
            meta.dataset = new this.datasetElementType();
          }
        }
        buildOrUpdateElements(resetNewElements) {
          const meta = this._cachedMeta;
          const dataset = this.getDataset();
          let stackChanged = false;
          this._dataCheck();
          const oldStacked = meta._stacked;
          meta._stacked = isStacked(meta.vScale, meta);
          if (meta.stack !== dataset.stack) {
            stackChanged = true;
            clearStacks(meta);
            meta.stack = dataset.stack;
          }
          this._resyncElements(resetNewElements);
          if (stackChanged || oldStacked !== meta._stacked) {
            updateStacks(this, meta._parsed);
            meta._stacked = isStacked(meta.vScale, meta);
          }
        }
        configure() {
          const config = this.chart.config;
          const scopeKeys = config.datasetScopeKeys(this._type);
          const scopes = config.getOptionScopes(this.getDataset(), scopeKeys, true);
          this.options = config.createResolver(scopes, this.getContext());
          this._parsing = this.options.parsing;
          this._cachedDataOpts = {};
        }
        parse(start, count) {
          const { _cachedMeta: meta, _data: data } = this;
          const { iScale, _stacked } = meta;
          const iAxis = iScale.axis;
          let sorted = start === 0 && count === data.length ? true : meta._sorted;
          let prev = start > 0 && meta._parsed[start - 1];
          let i2, cur, parsed;
          if (this._parsing === false) {
            meta._parsed = data;
            meta._sorted = true;
            parsed = data;
          } else {
            if (isArray(data[start])) {
              parsed = this.parseArrayData(meta, data, start, count);
            } else if (isObject(data[start])) {
              parsed = this.parseObjectData(meta, data, start, count);
            } else {
              parsed = this.parsePrimitiveData(meta, data, start, count);
            }
            const isNotInOrderComparedToPrev = () => cur[iAxis] === null || prev && cur[iAxis] < prev[iAxis];
            for (i2 = 0; i2 < count; ++i2) {
              meta._parsed[i2 + start] = cur = parsed[i2];
              if (sorted) {
                if (isNotInOrderComparedToPrev()) {
                  sorted = false;
                }
                prev = cur;
              }
            }
            meta._sorted = sorted;
          }
          if (_stacked) {
            updateStacks(this, parsed);
          }
        }
        parsePrimitiveData(meta, data, start, count) {
          const { iScale, vScale } = meta;
          const iAxis = iScale.axis;
          const vAxis = vScale.axis;
          const labels = iScale.getLabels();
          const singleScale = iScale === vScale;
          const parsed = new Array(count);
          let i2, ilen, index2;
          for (i2 = 0, ilen = count; i2 < ilen; ++i2) {
            index2 = i2 + start;
            parsed[i2] = {
              [iAxis]: singleScale || iScale.parse(labels[index2], index2),
              [vAxis]: vScale.parse(data[index2], index2)
            };
          }
          return parsed;
        }
        parseArrayData(meta, data, start, count) {
          const { xScale, yScale } = meta;
          const parsed = new Array(count);
          let i2, ilen, index2, item;
          for (i2 = 0, ilen = count; i2 < ilen; ++i2) {
            index2 = i2 + start;
            item = data[index2];
            parsed[i2] = {
              x: xScale.parse(item[0], index2),
              y: yScale.parse(item[1], index2)
            };
          }
          return parsed;
        }
        parseObjectData(meta, data, start, count) {
          const { xScale, yScale } = meta;
          const { xAxisKey = "x", yAxisKey = "y" } = this._parsing;
          const parsed = new Array(count);
          let i2, ilen, index2, item;
          for (i2 = 0, ilen = count; i2 < ilen; ++i2) {
            index2 = i2 + start;
            item = data[index2];
            parsed[i2] = {
              x: xScale.parse(resolveObjectKey(item, xAxisKey), index2),
              y: yScale.parse(resolveObjectKey(item, yAxisKey), index2)
            };
          }
          return parsed;
        }
        getParsed(index2) {
          return this._cachedMeta._parsed[index2];
        }
        getDataElement(index2) {
          return this._cachedMeta.data[index2];
        }
        applyStack(scale, parsed, mode) {
          const chart = this.chart;
          const meta = this._cachedMeta;
          const value = parsed[scale.axis];
          const stack = {
            keys: getSortedDatasetIndices(chart, true),
            values: parsed._stacks[scale.axis]._visualValues
          };
          return applyStack(stack, value, meta.index, {
            mode
          });
        }
        updateRangeFromParsed(range, scale, parsed, stack) {
          const parsedValue = parsed[scale.axis];
          let value = parsedValue === null ? NaN : parsedValue;
          const values = stack && parsed._stacks[scale.axis];
          if (stack && values) {
            stack.values = values;
            value = applyStack(stack, parsedValue, this._cachedMeta.index);
          }
          range.min = Math.min(range.min, value);
          range.max = Math.max(range.max, value);
        }
        getMinMax(scale, canStack) {
          const meta = this._cachedMeta;
          const _parsed = meta._parsed;
          const sorted = meta._sorted && scale === meta.iScale;
          const ilen = _parsed.length;
          const otherScale = this._getOtherScale(scale);
          const stack = createStack(canStack, meta, this.chart);
          const range = {
            min: Number.POSITIVE_INFINITY,
            max: Number.NEGATIVE_INFINITY
          };
          const { min: otherMin, max: otherMax } = getUserBounds(otherScale);
          let i2, parsed;
          function _skip() {
            parsed = _parsed[i2];
            const otherValue = parsed[otherScale.axis];
            return !isNumberFinite(parsed[scale.axis]) || otherMin > otherValue || otherMax < otherValue;
          }
          for (i2 = 0; i2 < ilen; ++i2) {
            if (_skip()) {
              continue;
            }
            this.updateRangeFromParsed(range, scale, parsed, stack);
            if (sorted) {
              break;
            }
          }
          if (sorted) {
            for (i2 = ilen - 1; i2 >= 0; --i2) {
              if (_skip()) {
                continue;
              }
              this.updateRangeFromParsed(range, scale, parsed, stack);
              break;
            }
          }
          return range;
        }
        getAllParsedValues(scale) {
          const parsed = this._cachedMeta._parsed;
          const values = [];
          let i2, ilen, value;
          for (i2 = 0, ilen = parsed.length; i2 < ilen; ++i2) {
            value = parsed[i2][scale.axis];
            if (isNumberFinite(value)) {
              values.push(value);
            }
          }
          return values;
        }
        getMaxOverflow() {
          return false;
        }
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const iScale = meta.iScale;
          const vScale = meta.vScale;
          const parsed = this.getParsed(index2);
          return {
            label: iScale ? "" + iScale.getLabelForValue(parsed[iScale.axis]) : "",
            value: vScale ? "" + vScale.getLabelForValue(parsed[vScale.axis]) : ""
          };
        }
        _update(mode) {
          const meta = this._cachedMeta;
          this.update(mode || "default");
          meta._clip = toClip(valueOrDefault(this.options.clip, defaultClip(meta.xScale, meta.yScale, this.getMaxOverflow())));
        }
        update(mode) {
        }
        draw() {
          const ctx = this._ctx;
          const chart = this.chart;
          const meta = this._cachedMeta;
          const elements2 = meta.data || [];
          const area = chart.chartArea;
          const active = [];
          const start = this._drawStart || 0;
          const count = this._drawCount || elements2.length - start;
          const drawActiveElementsOnTop = this.options.drawActiveElementsOnTop;
          let i2;
          if (meta.dataset) {
            meta.dataset.draw(ctx, area, start, count);
          }
          for (i2 = start; i2 < start + count; ++i2) {
            const element = elements2[i2];
            if (element.hidden) {
              continue;
            }
            if (element.active && drawActiveElementsOnTop) {
              active.push(element);
            } else {
              element.draw(ctx, area);
            }
          }
          for (i2 = 0; i2 < active.length; ++i2) {
            active[i2].draw(ctx, area);
          }
        }
        getStyle(index2, active) {
          const mode = active ? "active" : "default";
          return index2 === void 0 && this._cachedMeta.dataset ? this.resolveDatasetElementOptions(mode) : this.resolveDataElementOptions(index2 || 0, mode);
        }
        getContext(index2, active, mode) {
          const dataset = this.getDataset();
          let context;
          if (index2 >= 0 && index2 < this._cachedMeta.data.length) {
            const element = this._cachedMeta.data[index2];
            context = element.$context || (element.$context = createDataContext(this.getContext(), index2, element));
            context.parsed = this.getParsed(index2);
            context.raw = dataset.data[index2];
            context.index = context.dataIndex = index2;
          } else {
            context = this.$context || (this.$context = createDatasetContext(this.chart.getContext(), this.index));
            context.dataset = dataset;
            context.index = context.datasetIndex = this.index;
          }
          context.active = !!active;
          context.mode = mode;
          return context;
        }
        resolveDatasetElementOptions(mode) {
          return this._resolveElementOptions(this.datasetElementType.id, mode);
        }
        resolveDataElementOptions(index2, mode) {
          return this._resolveElementOptions(this.dataElementType.id, mode, index2);
        }
        _resolveElementOptions(elementType, mode = "default", index2) {
          const active = mode === "active";
          const cache = this._cachedDataOpts;
          const cacheKey = elementType + "-" + mode;
          const cached = cache[cacheKey];
          const sharing = this.enableOptionSharing && defined(index2);
          if (cached) {
            return cloneIfNotShared(cached, sharing);
          }
          const config = this.chart.config;
          const scopeKeys = config.datasetElementScopeKeys(this._type, elementType);
          const prefixes = active ? [
            `${elementType}Hover`,
            "hover",
            elementType,
            ""
          ] : [
            elementType,
            ""
          ];
          const scopes = config.getOptionScopes(this.getDataset(), scopeKeys);
          const names3 = Object.keys(defaults.elements[elementType]);
          const context = () => this.getContext(index2, active, mode);
          const values = config.resolveNamedOptions(scopes, names3, context, prefixes);
          if (values.$shared) {
            values.$shared = sharing;
            cache[cacheKey] = Object.freeze(cloneIfNotShared(values, sharing));
          }
          return values;
        }
        _resolveAnimations(index2, transition, active) {
          const chart = this.chart;
          const cache = this._cachedDataOpts;
          const cacheKey = `animation-${transition}`;
          const cached = cache[cacheKey];
          if (cached) {
            return cached;
          }
          let options;
          if (chart.options.animation !== false) {
            const config = this.chart.config;
            const scopeKeys = config.datasetAnimationScopeKeys(this._type, transition);
            const scopes = config.getOptionScopes(this.getDataset(), scopeKeys);
            options = config.createResolver(scopes, this.getContext(index2, active, transition));
          }
          const animations = new Animations(chart, options && options.animations);
          if (options && options._cacheable) {
            cache[cacheKey] = Object.freeze(animations);
          }
          return animations;
        }
        getSharedOptions(options) {
          if (!options.$shared) {
            return;
          }
          return this._sharedOptions || (this._sharedOptions = Object.assign({}, options));
        }
        includeOptions(mode, sharedOptions) {
          return !sharedOptions || isDirectUpdateMode(mode) || this.chart._animationsDisabled;
        }
        _getSharedOptions(start, mode) {
          const firstOpts = this.resolveDataElementOptions(start, mode);
          const previouslySharedOptions = this._sharedOptions;
          const sharedOptions = this.getSharedOptions(firstOpts);
          const includeOptions = this.includeOptions(mode, sharedOptions) || sharedOptions !== previouslySharedOptions;
          this.updateSharedOptions(sharedOptions, mode, firstOpts);
          return {
            sharedOptions,
            includeOptions
          };
        }
        updateElement(element, index2, properties, mode) {
          if (isDirectUpdateMode(mode)) {
            Object.assign(element, properties);
          } else {
            this._resolveAnimations(index2, mode).update(element, properties);
          }
        }
        updateSharedOptions(sharedOptions, mode, newOptions) {
          if (sharedOptions && !isDirectUpdateMode(mode)) {
            this._resolveAnimations(void 0, mode).update(sharedOptions, newOptions);
          }
        }
        _setStyle(element, index2, mode, active) {
          element.active = active;
          const options = this.getStyle(index2, active);
          this._resolveAnimations(index2, mode, active).update(element, {
            options: !active && this.getSharedOptions(options) || options
          });
        }
        removeHoverStyle(element, datasetIndex, index2) {
          this._setStyle(element, index2, "active", false);
        }
        setHoverStyle(element, datasetIndex, index2) {
          this._setStyle(element, index2, "active", true);
        }
        _removeDatasetHoverStyle() {
          const element = this._cachedMeta.dataset;
          if (element) {
            this._setStyle(element, void 0, "active", false);
          }
        }
        _setDatasetHoverStyle() {
          const element = this._cachedMeta.dataset;
          if (element) {
            this._setStyle(element, void 0, "active", true);
          }
        }
        _resyncElements(resetNewElements) {
          const data = this._data;
          const elements2 = this._cachedMeta.data;
          for (const [method, arg1, arg2] of this._syncList) {
            this[method](arg1, arg2);
          }
          this._syncList = [];
          const numMeta = elements2.length;
          const numData = data.length;
          const count = Math.min(numData, numMeta);
          if (count) {
            this.parse(0, count);
          }
          if (numData > numMeta) {
            this._insertElements(numMeta, numData - numMeta, resetNewElements);
          } else if (numData < numMeta) {
            this._removeElements(numData, numMeta - numData);
          }
        }
        _insertElements(start, count, resetNewElements = true) {
          const meta = this._cachedMeta;
          const data = meta.data;
          const end = start + count;
          let i2;
          const move = (arr) => {
            arr.length += count;
            for (i2 = arr.length - 1; i2 >= end; i2--) {
              arr[i2] = arr[i2 - count];
            }
          };
          move(data);
          for (i2 = start; i2 < end; ++i2) {
            data[i2] = new this.dataElementType();
          }
          if (this._parsing) {
            move(meta._parsed);
          }
          this.parse(start, count);
          if (resetNewElements) {
            this.updateElements(data, start, count, "reset");
          }
        }
        updateElements(element, start, count, mode) {
        }
        _removeElements(start, count) {
          const meta = this._cachedMeta;
          if (this._parsing) {
            const removed = meta._parsed.splice(start, count);
            if (meta._stacked) {
              clearStacks(meta, removed);
            }
          }
          meta.data.splice(start, count);
        }
        _sync(args) {
          if (this._parsing) {
            this._syncList.push(args);
          } else {
            const [method, arg1, arg2] = args;
            this[method](arg1, arg2);
          }
          this.chart._dataChanges.push([
            this.index,
            ...args
          ]);
        }
        _onDataPush() {
          const count = arguments.length;
          this._sync([
            "_insertElements",
            this.getDataset().data.length - count,
            count
          ]);
        }
        _onDataPop() {
          this._sync([
            "_removeElements",
            this._cachedMeta.data.length - 1,
            1
          ]);
        }
        _onDataShift() {
          this._sync([
            "_removeElements",
            0,
            1
          ]);
        }
        _onDataSplice(start, count) {
          if (count) {
            this._sync([
              "_removeElements",
              start,
              count
            ]);
          }
          const newCount = arguments.length - 2;
          if (newCount > 0) {
            this._sync([
              "_insertElements",
              start,
              newCount
            ]);
          }
        }
        _onDataUnshift() {
          this._sync([
            "_insertElements",
            0,
            arguments.length
          ]);
        }
      };
      BarController = class extends DatasetController {
        static id = "bar";
        static defaults = {
          datasetElementType: false,
          dataElementType: "bar",
          categoryPercentage: 0.8,
          barPercentage: 0.9,
          grouped: true,
          animations: {
            numbers: {
              type: "number",
              properties: [
                "x",
                "y",
                "base",
                "width",
                "height"
              ]
            }
          }
        };
        static overrides = {
          scales: {
            _index_: {
              type: "category",
              offset: true,
              grid: {
                offset: true
              }
            },
            _value_: {
              type: "linear",
              beginAtZero: true
            }
          }
        };
        parsePrimitiveData(meta, data, start, count) {
          return parseArrayOrPrimitive(meta, data, start, count);
        }
        parseArrayData(meta, data, start, count) {
          return parseArrayOrPrimitive(meta, data, start, count);
        }
        parseObjectData(meta, data, start, count) {
          const { iScale, vScale } = meta;
          const { xAxisKey = "x", yAxisKey = "y" } = this._parsing;
          const iAxisKey = iScale.axis === "x" ? xAxisKey : yAxisKey;
          const vAxisKey = vScale.axis === "x" ? xAxisKey : yAxisKey;
          const parsed = [];
          let i2, ilen, item, obj;
          for (i2 = start, ilen = start + count; i2 < ilen; ++i2) {
            obj = data[i2];
            item = {};
            item[iScale.axis] = iScale.parse(resolveObjectKey(obj, iAxisKey), i2);
            parsed.push(parseValue(resolveObjectKey(obj, vAxisKey), item, vScale, i2));
          }
          return parsed;
        }
        updateRangeFromParsed(range, scale, parsed, stack) {
          super.updateRangeFromParsed(range, scale, parsed, stack);
          const custom = parsed._custom;
          if (custom && scale === this._cachedMeta.vScale) {
            range.min = Math.min(range.min, custom.min);
            range.max = Math.max(range.max, custom.max);
          }
        }
        getMaxOverflow() {
          return 0;
        }
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const { iScale, vScale } = meta;
          const parsed = this.getParsed(index2);
          const custom = parsed._custom;
          const value = isFloatBar(custom) ? "[" + custom.start + ", " + custom.end + "]" : "" + vScale.getLabelForValue(parsed[vScale.axis]);
          return {
            label: "" + iScale.getLabelForValue(parsed[iScale.axis]),
            value
          };
        }
        initialize() {
          this.enableOptionSharing = true;
          super.initialize();
          const meta = this._cachedMeta;
          meta.stack = this.getDataset().stack;
        }
        update(mode) {
          const meta = this._cachedMeta;
          this.updateElements(meta.data, 0, meta.data.length, mode);
        }
        updateElements(bars, start, count, mode) {
          const reset = mode === "reset";
          const { index: index2, _cachedMeta: { vScale } } = this;
          const base = vScale.getBasePixel();
          const horizontal = vScale.isHorizontal();
          const ruler = this._getRuler();
          const { sharedOptions, includeOptions } = this._getSharedOptions(start, mode);
          for (let i2 = start; i2 < start + count; i2++) {
            const parsed = this.getParsed(i2);
            const vpixels = reset || isNullOrUndef(parsed[vScale.axis]) ? {
              base,
              head: base
            } : this._calculateBarValuePixels(i2);
            const ipixels = this._calculateBarIndexPixels(i2, ruler);
            const stack = (parsed._stacks || {})[vScale.axis];
            const properties = {
              horizontal,
              base: vpixels.base,
              enableBorderRadius: !stack || isFloatBar(parsed._custom) || index2 === stack._top || index2 === stack._bottom,
              x: horizontal ? vpixels.head : ipixels.center,
              y: horizontal ? ipixels.center : vpixels.head,
              height: horizontal ? ipixels.size : Math.abs(vpixels.size),
              width: horizontal ? Math.abs(vpixels.size) : ipixels.size
            };
            if (includeOptions) {
              properties.options = sharedOptions || this.resolveDataElementOptions(i2, bars[i2].active ? "active" : mode);
            }
            const options = properties.options || bars[i2].options;
            setBorderSkipped(properties, options, stack, index2);
            setInflateAmount(properties, options, ruler.ratio);
            this.updateElement(bars[i2], i2, properties, mode);
          }
        }
        _getStacks(last, dataIndex) {
          const { iScale } = this._cachedMeta;
          const metasets = iScale.getMatchingVisibleMetas(this._type).filter((meta) => meta.controller.options.grouped);
          const stacked = iScale.options.stacked;
          const stacks = [];
          const currentParsed = this._cachedMeta.controller.getParsed(dataIndex);
          const iScaleValue = currentParsed && currentParsed[iScale.axis];
          const skipNull = (meta) => {
            const parsed = meta._parsed.find((item) => item[iScale.axis] === iScaleValue);
            const val = parsed && parsed[meta.vScale.axis];
            if (isNullOrUndef(val) || isNaN(val)) {
              return true;
            }
          };
          for (const meta of metasets) {
            if (dataIndex !== void 0 && skipNull(meta)) {
              continue;
            }
            if (stacked === false || stacks.indexOf(meta.stack) === -1 || stacked === void 0 && meta.stack === void 0) {
              stacks.push(meta.stack);
            }
            if (meta.index === last) {
              break;
            }
          }
          if (!stacks.length) {
            stacks.push(void 0);
          }
          return stacks;
        }
        _getStackCount(index2) {
          return this._getStacks(void 0, index2).length;
        }
        _getAxisCount() {
          return this._getAxis().length;
        }
        getFirstScaleIdForIndexAxis() {
          const scales2 = this.chart.scales;
          const indexScaleId = this.chart.options.indexAxis;
          return Object.keys(scales2).filter((key) => scales2[key].axis === indexScaleId).shift();
        }
        _getAxis() {
          const axis = {};
          const firstScaleAxisId = this.getFirstScaleIdForIndexAxis();
          for (const dataset of this.chart.data.datasets) {
            axis[valueOrDefault(this.chart.options.indexAxis === "x" ? dataset.xAxisID : dataset.yAxisID, firstScaleAxisId)] = true;
          }
          return Object.keys(axis);
        }
        _getStackIndex(datasetIndex, name, dataIndex) {
          const stacks = this._getStacks(datasetIndex, dataIndex);
          const index2 = name !== void 0 ? stacks.indexOf(name) : -1;
          return index2 === -1 ? stacks.length - 1 : index2;
        }
        _getRuler() {
          const opts = this.options;
          const meta = this._cachedMeta;
          const iScale = meta.iScale;
          const pixels = [];
          let i2, ilen;
          for (i2 = 0, ilen = meta.data.length; i2 < ilen; ++i2) {
            pixels.push(iScale.getPixelForValue(this.getParsed(i2)[iScale.axis], i2));
          }
          const barThickness = opts.barThickness;
          const min = barThickness || computeMinSampleSize(meta);
          return {
            min,
            pixels,
            start: iScale._startPixel,
            end: iScale._endPixel,
            stackCount: this._getStackCount(),
            scale: iScale,
            grouped: opts.grouped,
            ratio: barThickness ? 1 : opts.categoryPercentage * opts.barPercentage
          };
        }
        _calculateBarValuePixels(index2) {
          const { _cachedMeta: { vScale, _stacked, index: datasetIndex }, options: { base: baseValue, minBarLength } } = this;
          const actualBase = baseValue || 0;
          const parsed = this.getParsed(index2);
          const custom = parsed._custom;
          const floating = isFloatBar(custom);
          let value = parsed[vScale.axis];
          let start = 0;
          let length = _stacked ? this.applyStack(vScale, parsed, _stacked) : value;
          let head, size;
          if (length !== value) {
            start = length - value;
            length = value;
          }
          if (floating) {
            value = custom.barStart;
            length = custom.barEnd - custom.barStart;
            if (value !== 0 && sign(value) !== sign(custom.barEnd)) {
              start = 0;
            }
            start += value;
          }
          const startValue = !isNullOrUndef(baseValue) && !floating ? baseValue : start;
          let base = vScale.getPixelForValue(startValue);
          if (this.chart.getDataVisibility(index2)) {
            head = vScale.getPixelForValue(start + length);
          } else {
            head = base;
          }
          size = head - base;
          if (Math.abs(size) < minBarLength) {
            size = barSign(size, vScale, actualBase) * minBarLength;
            if (value === actualBase) {
              base -= size / 2;
            }
            const startPixel = vScale.getPixelForDecimal(0);
            const endPixel = vScale.getPixelForDecimal(1);
            const min = Math.min(startPixel, endPixel);
            const max = Math.max(startPixel, endPixel);
            base = Math.max(Math.min(base, max), min);
            head = base + size;
            if (_stacked && !floating) {
              parsed._stacks[vScale.axis]._visualValues[datasetIndex] = vScale.getValueForPixel(head) - vScale.getValueForPixel(base);
            }
          }
          if (base === vScale.getPixelForValue(actualBase)) {
            const halfGrid = sign(size) * vScale.getLineWidthForValue(actualBase) / 2;
            base += halfGrid;
            size -= halfGrid;
          }
          return {
            size,
            base,
            head,
            center: head + size / 2
          };
        }
        _calculateBarIndexPixels(index2, ruler) {
          const scale = ruler.scale;
          const options = this.options;
          const skipNull = options.skipNull;
          const maxBarThickness = valueOrDefault(options.maxBarThickness, Infinity);
          let center, size;
          const axisCount = this._getAxisCount();
          if (ruler.grouped) {
            const stackCount = skipNull ? this._getStackCount(index2) : ruler.stackCount;
            const range = options.barThickness === "flex" ? computeFlexCategoryTraits(index2, ruler, options, stackCount * axisCount) : computeFitCategoryTraits(index2, ruler, options, stackCount * axisCount);
            const axisID = this.chart.options.indexAxis === "x" ? this.getDataset().xAxisID : this.getDataset().yAxisID;
            const axisNumber = this._getAxis().indexOf(valueOrDefault(axisID, this.getFirstScaleIdForIndexAxis()));
            const stackIndex = this._getStackIndex(this.index, this._cachedMeta.stack, skipNull ? index2 : void 0) + axisNumber;
            center = range.start + range.chunk * stackIndex + range.chunk / 2;
            size = Math.min(maxBarThickness, range.chunk * range.ratio);
          } else {
            center = scale.getPixelForValue(this.getParsed(index2)[scale.axis], index2);
            size = Math.min(maxBarThickness, ruler.min * ruler.ratio);
          }
          return {
            base: center - size / 2,
            head: center + size / 2,
            center,
            size
          };
        }
        draw() {
          const meta = this._cachedMeta;
          const vScale = meta.vScale;
          const rects = meta.data;
          const ilen = rects.length;
          let i2 = 0;
          for (; i2 < ilen; ++i2) {
            if (this.getParsed(i2)[vScale.axis] !== null && !rects[i2].hidden) {
              rects[i2].draw(this._ctx);
            }
          }
        }
      };
      BubbleController = class extends DatasetController {
        static id = "bubble";
        static defaults = {
          datasetElementType: false,
          dataElementType: "point",
          animations: {
            numbers: {
              type: "number",
              properties: [
                "x",
                "y",
                "borderWidth",
                "radius"
              ]
            }
          }
        };
        static overrides = {
          scales: {
            x: {
              type: "linear"
            },
            y: {
              type: "linear"
            }
          }
        };
        initialize() {
          this.enableOptionSharing = true;
          super.initialize();
        }
        parsePrimitiveData(meta, data, start, count) {
          const parsed = super.parsePrimitiveData(meta, data, start, count);
          for (let i2 = 0; i2 < parsed.length; i2++) {
            parsed[i2]._custom = this.resolveDataElementOptions(i2 + start).radius;
          }
          return parsed;
        }
        parseArrayData(meta, data, start, count) {
          const parsed = super.parseArrayData(meta, data, start, count);
          for (let i2 = 0; i2 < parsed.length; i2++) {
            const item = data[start + i2];
            parsed[i2]._custom = valueOrDefault(item[2], this.resolveDataElementOptions(i2 + start).radius);
          }
          return parsed;
        }
        parseObjectData(meta, data, start, count) {
          const parsed = super.parseObjectData(meta, data, start, count);
          for (let i2 = 0; i2 < parsed.length; i2++) {
            const item = data[start + i2];
            parsed[i2]._custom = valueOrDefault(item && item.r && +item.r, this.resolveDataElementOptions(i2 + start).radius);
          }
          return parsed;
        }
        getMaxOverflow() {
          const data = this._cachedMeta.data;
          let max = 0;
          for (let i2 = data.length - 1; i2 >= 0; --i2) {
            max = Math.max(max, data[i2].size(this.resolveDataElementOptions(i2)) / 2);
          }
          return max > 0 && max;
        }
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const labels = this.chart.data.labels || [];
          const { xScale, yScale } = meta;
          const parsed = this.getParsed(index2);
          const x = xScale.getLabelForValue(parsed.x);
          const y = yScale.getLabelForValue(parsed.y);
          const r = parsed._custom;
          return {
            label: labels[index2] || "",
            value: "(" + x + ", " + y + (r ? ", " + r : "") + ")"
          };
        }
        update(mode) {
          const points = this._cachedMeta.data;
          this.updateElements(points, 0, points.length, mode);
        }
        updateElements(points, start, count, mode) {
          const reset = mode === "reset";
          const { iScale, vScale } = this._cachedMeta;
          const { sharedOptions, includeOptions } = this._getSharedOptions(start, mode);
          const iAxis = iScale.axis;
          const vAxis = vScale.axis;
          for (let i2 = start; i2 < start + count; i2++) {
            const point = points[i2];
            const parsed = !reset && this.getParsed(i2);
            const properties = {};
            const iPixel = properties[iAxis] = reset ? iScale.getPixelForDecimal(0.5) : iScale.getPixelForValue(parsed[iAxis]);
            const vPixel = properties[vAxis] = reset ? vScale.getBasePixel() : vScale.getPixelForValue(parsed[vAxis]);
            properties.skip = isNaN(iPixel) || isNaN(vPixel);
            if (includeOptions) {
              properties.options = sharedOptions || this.resolveDataElementOptions(i2, point.active ? "active" : mode);
              if (reset) {
                properties.options.radius = 0;
              }
            }
            this.updateElement(point, i2, properties, mode);
          }
        }
        resolveDataElementOptions(index2, mode) {
          const parsed = this.getParsed(index2);
          let values = super.resolveDataElementOptions(index2, mode);
          if (values.$shared) {
            values = Object.assign({}, values, {
              $shared: false
            });
          }
          const radius = values.radius;
          if (mode !== "active") {
            values.radius = 0;
          }
          values.radius += valueOrDefault(parsed && parsed._custom, radius);
          return values;
        }
      };
      DoughnutController = class extends DatasetController {
        static id = "doughnut";
        static defaults = {
          datasetElementType: false,
          dataElementType: "arc",
          animation: {
            animateRotate: true,
            animateScale: false
          },
          animations: {
            numbers: {
              type: "number",
              properties: [
                "circumference",
                "endAngle",
                "innerRadius",
                "outerRadius",
                "startAngle",
                "x",
                "y",
                "offset",
                "borderWidth",
                "spacing"
              ]
            }
          },
          cutout: "50%",
          rotation: 0,
          circumference: 360,
          radius: "100%",
          spacing: 0,
          spacingMode: "angular",
          indexAxis: "r"
        };
        static descriptors = {
          _scriptable: (name) => name !== "spacing" && name !== "spacingMode",
          _indexable: (name) => name !== "spacing" && name !== "spacingMode" && !name.startsWith("borderDash") && !name.startsWith("hoverBorderDash")
        };
        static overrides = {
          aspectRatio: 1,
          plugins: {
            legend: {
              labels: {
                generateLabels(chart) {
                  const data = chart.data;
                  const { labels: { pointStyle, textAlign, color: color2, useBorderRadius, borderRadius } } = chart.legend.options;
                  if (data.labels.length && data.datasets.length) {
                    return data.labels.map((label, i2) => {
                      const meta = chart.getDatasetMeta(0);
                      const style = meta.controller.getStyle(i2);
                      return {
                        text: label,
                        fillStyle: style.backgroundColor,
                        fontColor: color2,
                        hidden: !chart.getDataVisibility(i2),
                        lineDash: style.borderDash,
                        lineDashOffset: style.borderDashOffset,
                        lineJoin: style.borderJoinStyle,
                        lineWidth: style.borderWidth,
                        strokeStyle: style.borderColor,
                        textAlign,
                        pointStyle,
                        borderRadius: useBorderRadius && (borderRadius || style.borderRadius),
                        index: i2
                      };
                    });
                  }
                  return [];
                }
              },
              onClick(e, legendItem, legend) {
                legend.chart.toggleDataVisibility(legendItem.index);
                legend.chart.update();
              }
            }
          }
        };
        constructor(chart, datasetIndex) {
          super(chart, datasetIndex);
          this.enableOptionSharing = true;
          this.innerRadius = void 0;
          this.outerRadius = void 0;
          this.offsetX = void 0;
          this.offsetY = void 0;
        }
        linkScales() {
        }
        parse(start, count) {
          const data = this.getDataset().data;
          const meta = this._cachedMeta;
          if (this._parsing === false) {
            meta._parsed = data;
          } else {
            let getter = (i3) => +data[i3];
            if (isObject(data[start])) {
              const { key = "value" } = this._parsing;
              getter = (i3) => +resolveObjectKey(data[i3], key);
            }
            let i2, ilen;
            for (i2 = start, ilen = start + count; i2 < ilen; ++i2) {
              meta._parsed[i2] = getter(i2);
            }
          }
        }
        _getRotation() {
          return toRadians(this.options.rotation - 90);
        }
        _getCircumference() {
          return toRadians(this.options.circumference);
        }
        _getRotationExtents() {
          let min = TAU;
          let max = -TAU;
          for (let i2 = 0; i2 < this.chart.data.datasets.length; ++i2) {
            if (this.chart.isDatasetVisible(i2) && this.chart.getDatasetMeta(i2).type === this._type) {
              const controller = this.chart.getDatasetMeta(i2).controller;
              const rotation = controller._getRotation();
              const circumference = controller._getCircumference();
              min = Math.min(min, rotation);
              max = Math.max(max, rotation + circumference);
            }
          }
          return {
            rotation: min,
            circumference: max - min
          };
        }
        update(mode) {
          const chart = this.chart;
          const { chartArea } = chart;
          const meta = this._cachedMeta;
          const arcs = meta.data;
          const spacing = this.getMaxBorderWidth() + this.getMaxOffset(arcs) + this.options.spacing;
          const maxSize = Math.max((Math.min(chartArea.width, chartArea.height) - spacing) / 2, 0);
          const cutout = Math.min(toPercentage(this.options.cutout, maxSize), 1);
          const chartWeight = this._getRingWeight(this.index);
          const { circumference, rotation } = this._getRotationExtents();
          const { ratioX, ratioY, offsetX, offsetY } = getRatioAndOffset(rotation, circumference, cutout);
          const maxWidth = (chartArea.width - spacing) / ratioX;
          const maxHeight = (chartArea.height - spacing) / ratioY;
          const maxRadius = Math.max(Math.min(maxWidth, maxHeight) / 2, 0);
          const outerRadius = toDimension(this.options.radius, maxRadius);
          const innerRadius = Math.max(outerRadius * cutout, 0);
          const radiusLength = (outerRadius - innerRadius) / this._getVisibleDatasetWeightTotal();
          this.offsetX = offsetX * outerRadius;
          this.offsetY = offsetY * outerRadius;
          meta.total = this.calculateTotal();
          this.outerRadius = outerRadius - radiusLength * this._getRingWeightOffset(this.index);
          this.innerRadius = Math.max(this.outerRadius - radiusLength * chartWeight, 0);
          this.updateElements(arcs, 0, arcs.length, mode);
        }
        _circumference(i2, reset) {
          const opts = this.options;
          const meta = this._cachedMeta;
          const circumference = this._getCircumference();
          if (reset && opts.animation.animateRotate || !this.chart.getDataVisibility(i2) || meta._parsed[i2] === null || meta.data[i2].hidden) {
            return 0;
          }
          return this.calculateCircumference(meta._parsed[i2] * circumference / TAU);
        }
        updateElements(arcs, start, count, mode) {
          const reset = mode === "reset";
          const chart = this.chart;
          const chartArea = chart.chartArea;
          const opts = chart.options;
          const animationOpts = opts.animation;
          const centerX = (chartArea.left + chartArea.right) / 2;
          const centerY = (chartArea.top + chartArea.bottom) / 2;
          const animateScale = reset && animationOpts.animateScale;
          const innerRadius = animateScale ? 0 : this.innerRadius;
          const outerRadius = animateScale ? 0 : this.outerRadius;
          const { sharedOptions, includeOptions } = this._getSharedOptions(start, mode);
          let startAngle = this._getRotation();
          let i2;
          for (i2 = 0; i2 < start; ++i2) {
            startAngle += this._circumference(i2, reset);
          }
          for (i2 = start; i2 < start + count; ++i2) {
            const circumference = this._circumference(i2, reset);
            const arc = arcs[i2];
            const properties = {
              x: centerX + this.offsetX,
              y: centerY + this.offsetY,
              startAngle,
              endAngle: startAngle + circumference,
              circumference,
              outerRadius,
              innerRadius
            };
            if (includeOptions) {
              properties.options = sharedOptions || this.resolveDataElementOptions(i2, arc.active ? "active" : mode);
            }
            startAngle += circumference;
            this.updateElement(arc, i2, properties, mode);
          }
        }
        calculateTotal() {
          const meta = this._cachedMeta;
          const metaData = meta.data;
          let total = 0;
          let i2;
          for (i2 = 0; i2 < metaData.length; i2++) {
            const value = meta._parsed[i2];
            if (value !== null && !isNaN(value) && this.chart.getDataVisibility(i2) && !metaData[i2].hidden) {
              total += Math.abs(value);
            }
          }
          return total;
        }
        calculateCircumference(value) {
          const total = this._cachedMeta.total;
          if (total > 0 && !isNaN(value)) {
            return TAU * (Math.abs(value) / total);
          }
          return 0;
        }
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const chart = this.chart;
          const labels = chart.data.labels || [];
          const value = formatNumber(meta._parsed[index2], chart.options.locale);
          return {
            label: labels[index2] || "",
            value
          };
        }
        getMaxBorderWidth(arcs) {
          let max = 0;
          const chart = this.chart;
          let i2, ilen, meta, controller, options;
          if (!arcs) {
            for (i2 = 0, ilen = chart.data.datasets.length; i2 < ilen; ++i2) {
              if (chart.isDatasetVisible(i2)) {
                meta = chart.getDatasetMeta(i2);
                arcs = meta.data;
                controller = meta.controller;
                break;
              }
            }
          }
          if (!arcs) {
            return 0;
          }
          for (i2 = 0, ilen = arcs.length; i2 < ilen; ++i2) {
            options = controller.resolveDataElementOptions(i2);
            if (options.borderAlign !== "inner") {
              max = Math.max(max, options.borderWidth || 0, options.hoverBorderWidth || 0);
            }
          }
          return max;
        }
        getMaxOffset(arcs) {
          let max = 0;
          for (let i2 = 0, ilen = arcs.length; i2 < ilen; ++i2) {
            const options = this.resolveDataElementOptions(i2);
            max = Math.max(max, options.offset || 0, options.hoverOffset || 0);
          }
          return max;
        }
        _getRingWeightOffset(datasetIndex) {
          let ringWeightOffset = 0;
          for (let i2 = 0; i2 < datasetIndex; ++i2) {
            if (this.chart.isDatasetVisible(i2)) {
              ringWeightOffset += this._getRingWeight(i2);
            }
          }
          return ringWeightOffset;
        }
        _getRingWeight(datasetIndex) {
          return Math.max(valueOrDefault(this.chart.data.datasets[datasetIndex].weight, 1), 0);
        }
        _getVisibleDatasetWeightTotal() {
          return this._getRingWeightOffset(this.chart.data.datasets.length) || 1;
        }
      };
      LineController = class extends DatasetController {
        static id = "line";
        static defaults = {
          datasetElementType: "line",
          dataElementType: "point",
          showLine: true,
          spanGaps: false
        };
        static overrides = {
          scales: {
            _index_: {
              type: "category"
            },
            _value_: {
              type: "linear"
            }
          }
        };
        initialize() {
          this.enableOptionSharing = true;
          this.supportsDecimation = true;
          super.initialize();
        }
        update(mode) {
          const meta = this._cachedMeta;
          const { dataset: line, data: points = [], _dataset } = meta;
          const animationsDisabled = this.chart._animationsDisabled;
          let { start, count } = _getStartAndCountOfVisiblePoints(meta, points, animationsDisabled);
          this._drawStart = start;
          this._drawCount = count;
          if (_scaleRangesChanged(meta)) {
            start = 0;
            count = points.length;
          }
          line._chart = this.chart;
          line._datasetIndex = this.index;
          line._decimated = !!_dataset._decimated;
          line.points = points;
          const options = this.resolveDatasetElementOptions(mode);
          if (!this.options.showLine) {
            options.borderWidth = 0;
          }
          options.segment = this.options.segment;
          this.updateElement(line, void 0, {
            animated: !animationsDisabled,
            options
          }, mode);
          this.updateElements(points, start, count, mode);
        }
        updateElements(points, start, count, mode) {
          const reset = mode === "reset";
          const { iScale, vScale, _stacked, _dataset } = this._cachedMeta;
          const { sharedOptions, includeOptions } = this._getSharedOptions(start, mode);
          const iAxis = iScale.axis;
          const vAxis = vScale.axis;
          const { spanGaps, segment } = this.options;
          const maxGapLength = isNumber(spanGaps) ? spanGaps : Number.POSITIVE_INFINITY;
          const directUpdate = this.chart._animationsDisabled || reset || mode === "none";
          const end = start + count;
          const pointsCount = points.length;
          let prevParsed = start > 0 && this.getParsed(start - 1);
          for (let i2 = 0; i2 < pointsCount; ++i2) {
            const point = points[i2];
            const properties = directUpdate ? point : {};
            if (i2 < start || i2 >= end) {
              properties.skip = true;
              continue;
            }
            const parsed = this.getParsed(i2);
            const nullData = isNullOrUndef(parsed[vAxis]);
            const iPixel = properties[iAxis] = iScale.getPixelForValue(parsed[iAxis], i2);
            const vPixel = properties[vAxis] = reset || nullData ? vScale.getBasePixel() : vScale.getPixelForValue(_stacked ? this.applyStack(vScale, parsed, _stacked) : parsed[vAxis], i2);
            properties.skip = isNaN(iPixel) || isNaN(vPixel) || nullData;
            properties.stop = i2 > 0 && Math.abs(parsed[iAxis] - prevParsed[iAxis]) > maxGapLength;
            if (segment) {
              properties.parsed = parsed;
              properties.raw = _dataset.data[i2];
            }
            if (includeOptions) {
              properties.options = sharedOptions || this.resolveDataElementOptions(i2, point.active ? "active" : mode);
            }
            if (!directUpdate) {
              this.updateElement(point, i2, properties, mode);
            }
            prevParsed = parsed;
          }
        }
        getMaxOverflow() {
          const meta = this._cachedMeta;
          const dataset = meta.dataset;
          const border = dataset.options && dataset.options.borderWidth || 0;
          const data = meta.data || [];
          if (!data.length) {
            return border;
          }
          const firstPoint = data[0].size(this.resolveDataElementOptions(0));
          const lastPoint = data[data.length - 1].size(this.resolveDataElementOptions(data.length - 1));
          return Math.max(border, firstPoint, lastPoint) / 2;
        }
        draw() {
          const meta = this._cachedMeta;
          meta.dataset.updateControlPoints(this.chart.chartArea, meta.iScale.axis);
          super.draw();
        }
      };
      PolarAreaController = class extends DatasetController {
        static id = "polarArea";
        static defaults = {
          dataElementType: "arc",
          animation: {
            animateRotate: true,
            animateScale: true
          },
          animations: {
            numbers: {
              type: "number",
              properties: [
                "x",
                "y",
                "startAngle",
                "endAngle",
                "innerRadius",
                "outerRadius"
              ]
            }
          },
          indexAxis: "r",
          startAngle: 0,
          spacing: 0,
          spacingMode: "proportional"
        };
        static overrides = {
          aspectRatio: 1,
          plugins: {
            legend: {
              labels: {
                generateLabels(chart) {
                  const data = chart.data;
                  if (data.labels.length && data.datasets.length) {
                    const { labels: { pointStyle, color: color2 } } = chart.legend.options;
                    return data.labels.map((label, i2) => {
                      const meta = chart.getDatasetMeta(0);
                      const style = meta.controller.getStyle(i2);
                      return {
                        text: label,
                        fillStyle: style.backgroundColor,
                        strokeStyle: style.borderColor,
                        fontColor: color2,
                        lineWidth: style.borderWidth,
                        pointStyle,
                        hidden: !chart.getDataVisibility(i2),
                        index: i2
                      };
                    });
                  }
                  return [];
                }
              },
              onClick(e, legendItem, legend) {
                legend.chart.toggleDataVisibility(legendItem.index);
                legend.chart.update();
              }
            }
          },
          scales: {
            r: {
              type: "radialLinear",
              angleLines: {
                display: false
              },
              beginAtZero: true,
              grid: {
                circular: true
              },
              pointLabels: {
                display: false
              },
              startAngle: 0
            }
          }
        };
        constructor(chart, datasetIndex) {
          super(chart, datasetIndex);
          this.innerRadius = void 0;
          this.outerRadius = void 0;
        }
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const chart = this.chart;
          const labels = chart.data.labels || [];
          const value = formatNumber(meta._parsed[index2].r, chart.options.locale);
          return {
            label: labels[index2] || "",
            value
          };
        }
        parseObjectData(meta, data, start, count) {
          return _parseObjectDataRadialScale.bind(this)(meta, data, start, count);
        }
        update(mode) {
          const arcs = this._cachedMeta.data;
          this._updateRadius();
          this.updateElements(arcs, 0, arcs.length, mode);
        }
        getMinMax() {
          const meta = this._cachedMeta;
          const range = {
            min: Number.POSITIVE_INFINITY,
            max: Number.NEGATIVE_INFINITY
          };
          meta.data.forEach((element, index2) => {
            const parsed = this.getParsed(index2).r;
            if (!isNaN(parsed) && this.chart.getDataVisibility(index2)) {
              if (parsed < range.min) {
                range.min = parsed;
              }
              if (parsed > range.max) {
                range.max = parsed;
              }
            }
          });
          return range;
        }
        _updateRadius() {
          const chart = this.chart;
          const chartArea = chart.chartArea;
          const opts = chart.options;
          const minSize = Math.min(chartArea.right - chartArea.left, chartArea.bottom - chartArea.top);
          const outerRadius = Math.max(minSize / 2, 0);
          const innerRadius = Math.max(opts.cutoutPercentage ? outerRadius / 100 * opts.cutoutPercentage : 1, 0);
          const radiusLength = (outerRadius - innerRadius) / chart.getVisibleDatasetCount();
          this.outerRadius = outerRadius - radiusLength * this.index;
          this.innerRadius = this.outerRadius - radiusLength;
        }
        updateElements(arcs, start, count, mode) {
          const reset = mode === "reset";
          const chart = this.chart;
          const opts = chart.options;
          const animationOpts = opts.animation;
          const scale = this._cachedMeta.rScale;
          const centerX = scale.xCenter;
          const centerY = scale.yCenter;
          const datasetStartAngle = scale.getIndexAngle(0) - 0.5 * PI;
          let angle = datasetStartAngle;
          let i2;
          const defaultAngle = 360 / this.countVisibleElements();
          for (i2 = 0; i2 < start; ++i2) {
            angle += this._computeAngle(i2, mode, defaultAngle);
          }
          for (i2 = start; i2 < start + count; i2++) {
            const arc = arcs[i2];
            let startAngle = angle;
            let endAngle = angle + this._computeAngle(i2, mode, defaultAngle);
            let outerRadius = chart.getDataVisibility(i2) ? scale.getDistanceFromCenterForValue(this.getParsed(i2).r) : 0;
            angle = endAngle;
            if (reset) {
              if (animationOpts.animateScale) {
                outerRadius = 0;
              }
              if (animationOpts.animateRotate) {
                startAngle = endAngle = datasetStartAngle;
              }
            }
            const properties = {
              x: centerX,
              y: centerY,
              innerRadius: 0,
              outerRadius,
              startAngle,
              endAngle,
              options: this.resolveDataElementOptions(i2, arc.active ? "active" : mode)
            };
            if (properties.options.spacing === 0) {
              properties.options.spacing = this.options.spacing;
            }
            if (properties.options.spacingMode === "angular") {
              properties.options.spacingMode = this.options.spacingMode;
            }
            this.updateElement(arc, i2, properties, mode);
          }
        }
        countVisibleElements() {
          const meta = this._cachedMeta;
          let count = 0;
          meta.data.forEach((element, index2) => {
            if (!isNaN(this.getParsed(index2).r) && this.chart.getDataVisibility(index2)) {
              count++;
            }
          });
          return count;
        }
        _computeAngle(index2, mode, defaultAngle) {
          return this.chart.getDataVisibility(index2) ? toRadians(this.resolveDataElementOptions(index2, mode).angle || defaultAngle) : 0;
        }
      };
      PieController = class extends DoughnutController {
        static id = "pie";
        static defaults = {
          cutout: 0,
          rotation: 0,
          circumference: 360,
          radius: "100%"
        };
      };
      RadarController = class extends DatasetController {
        static id = "radar";
        static defaults = {
          datasetElementType: "line",
          dataElementType: "point",
          indexAxis: "r",
          showLine: true,
          elements: {
            line: {
              fill: "start"
            }
          }
        };
        static overrides = {
          aspectRatio: 1,
          scales: {
            r: {
              type: "radialLinear"
            }
          }
        };
        getLabelAndValue(index2) {
          const vScale = this._cachedMeta.vScale;
          const parsed = this.getParsed(index2);
          return {
            label: vScale.getLabels()[index2],
            value: "" + vScale.getLabelForValue(parsed[vScale.axis])
          };
        }
        parseObjectData(meta, data, start, count) {
          return _parseObjectDataRadialScale.bind(this)(meta, data, start, count);
        }
        update(mode) {
          const meta = this._cachedMeta;
          const line = meta.dataset;
          const points = meta.data || [];
          const labels = meta.iScale.getLabels();
          line.points = points;
          if (mode !== "resize") {
            const options = this.resolveDatasetElementOptions(mode);
            if (!this.options.showLine) {
              options.borderWidth = 0;
            }
            const properties = {
              _loop: true,
              _fullLoop: labels.length === points.length,
              options
            };
            this.updateElement(line, void 0, properties, mode);
          }
          this.updateElements(points, 0, points.length, mode);
        }
        updateElements(points, start, count, mode) {
          const scale = this._cachedMeta.rScale;
          const reset = mode === "reset";
          for (let i2 = start; i2 < start + count; i2++) {
            const point = points[i2];
            const options = this.resolveDataElementOptions(i2, point.active ? "active" : mode);
            const pointPosition = scale.getPointPositionForValue(i2, this.getParsed(i2).r);
            const x = reset ? scale.xCenter : pointPosition.x;
            const y = reset ? scale.yCenter : pointPosition.y;
            const properties = {
              x,
              y,
              angle: pointPosition.angle,
              skip: isNaN(x) || isNaN(y),
              options
            };
            this.updateElement(point, i2, properties, mode);
          }
        }
      };
      ScatterController = class extends DatasetController {
        static id = "scatter";
        static defaults = {
          datasetElementType: false,
          dataElementType: "point",
          showLine: false,
          fill: false
        };
        static overrides = {
          interaction: {
            mode: "point"
          },
          scales: {
            x: {
              type: "linear"
            },
            y: {
              type: "linear"
            }
          }
        };
        getLabelAndValue(index2) {
          const meta = this._cachedMeta;
          const labels = this.chart.data.labels || [];
          const { xScale, yScale } = meta;
          const parsed = this.getParsed(index2);
          const x = xScale.getLabelForValue(parsed.x);
          const y = yScale.getLabelForValue(parsed.y);
          return {
            label: labels[index2] || "",
            value: "(" + x + ", " + y + ")"
          };
        }
        update(mode) {
          const meta = this._cachedMeta;
          const { data: points = [] } = meta;
          const animationsDisabled = this.chart._animationsDisabled;
          let { start, count } = _getStartAndCountOfVisiblePoints(meta, points, animationsDisabled);
          this._drawStart = start;
          this._drawCount = count;
          if (_scaleRangesChanged(meta)) {
            start = 0;
            count = points.length;
          }
          if (this.options.showLine) {
            if (!this.datasetElementType) {
              this.addElements();
            }
            const { dataset: line, _dataset } = meta;
            line._chart = this.chart;
            line._datasetIndex = this.index;
            line._decimated = !!_dataset._decimated;
            line.points = points;
            const options = this.resolveDatasetElementOptions(mode);
            options.segment = this.options.segment;
            this.updateElement(line, void 0, {
              animated: !animationsDisabled,
              options
            }, mode);
          } else if (this.datasetElementType) {
            delete meta.dataset;
            this.datasetElementType = false;
          }
          this.updateElements(points, start, count, mode);
        }
        addElements() {
          const { showLine } = this.options;
          if (!this.datasetElementType && showLine) {
            this.datasetElementType = this.chart.registry.getElement("line");
          }
          super.addElements();
        }
        updateElements(points, start, count, mode) {
          const reset = mode === "reset";
          const { iScale, vScale, _stacked, _dataset } = this._cachedMeta;
          const firstOpts = this.resolveDataElementOptions(start, mode);
          const sharedOptions = this.getSharedOptions(firstOpts);
          const includeOptions = this.includeOptions(mode, sharedOptions);
          const iAxis = iScale.axis;
          const vAxis = vScale.axis;
          const { spanGaps, segment } = this.options;
          const maxGapLength = isNumber(spanGaps) ? spanGaps : Number.POSITIVE_INFINITY;
          const directUpdate = this.chart._animationsDisabled || reset || mode === "none";
          let prevParsed = start > 0 && this.getParsed(start - 1);
          for (let i2 = start; i2 < start + count; ++i2) {
            const point = points[i2];
            const parsed = this.getParsed(i2);
            const properties = directUpdate ? point : {};
            const nullData = isNullOrUndef(parsed[vAxis]);
            const iPixel = properties[iAxis] = iScale.getPixelForValue(parsed[iAxis], i2);
            const vPixel = properties[vAxis] = reset || nullData ? vScale.getBasePixel() : vScale.getPixelForValue(_stacked ? this.applyStack(vScale, parsed, _stacked) : parsed[vAxis], i2);
            properties.skip = isNaN(iPixel) || isNaN(vPixel) || nullData;
            properties.stop = i2 > 0 && Math.abs(parsed[iAxis] - prevParsed[iAxis]) > maxGapLength;
            if (segment) {
              properties.parsed = parsed;
              properties.raw = _dataset.data[i2];
            }
            if (includeOptions) {
              properties.options = sharedOptions || this.resolveDataElementOptions(i2, point.active ? "active" : mode);
            }
            if (!directUpdate) {
              this.updateElement(point, i2, properties, mode);
            }
            prevParsed = parsed;
          }
          this.updateSharedOptions(sharedOptions, mode, firstOpts);
        }
        getMaxOverflow() {
          const meta = this._cachedMeta;
          const data = meta.data || [];
          if (!this.options.showLine) {
            let max = 0;
            for (let i2 = data.length - 1; i2 >= 0; --i2) {
              max = Math.max(max, data[i2].size(this.resolveDataElementOptions(i2)) / 2);
            }
            return max > 0 && max;
          }
          const dataset = meta.dataset;
          const border = dataset.options && dataset.options.borderWidth || 0;
          if (!data.length) {
            return border;
          }
          const firstPoint = data[0].size(this.resolveDataElementOptions(0));
          const lastPoint = data[data.length - 1].size(this.resolveDataElementOptions(data.length - 1));
          return Math.max(border, firstPoint, lastPoint) / 2;
        }
      };
      controllers = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        BarController,
        BubbleController,
        DoughnutController,
        LineController,
        PieController,
        PolarAreaController,
        RadarController,
        ScatterController
      });
      DateAdapterBase = class _DateAdapterBase {
        /**
        * Override default date adapter methods.
        * Accepts type parameter to define options type.
        * @example
        * Chart._adapters._date.override<{myAdapterOption: string}>({
        *   init() {
        *     console.log(this.options.myAdapterOption);
        *   }
        * })
        */
        static override(members) {
          Object.assign(_DateAdapterBase.prototype, members);
        }
        options;
        constructor(options) {
          this.options = options || {};
        }
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        init() {
        }
        formats() {
          return abstract();
        }
        parse() {
          return abstract();
        }
        format() {
          return abstract();
        }
        add() {
          return abstract();
        }
        diff() {
          return abstract();
        }
        startOf() {
          return abstract();
        }
        endOf() {
          return abstract();
        }
      };
      adapters = {
        _date: DateAdapterBase
      };
      Interaction = {
        evaluateInteractionItems,
        modes: {
          index(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            const axis = options.axis || "x";
            const includeInvisible = options.includeInvisible || false;
            const items = options.intersect ? getIntersectItems(chart, position, axis, useFinalPosition, includeInvisible) : getNearestItems(chart, position, axis, false, useFinalPosition, includeInvisible);
            const elements2 = [];
            if (!items.length) {
              return [];
            }
            chart.getSortedVisibleDatasetMetas().forEach((meta) => {
              const index2 = items[0].index;
              const element = meta.data[index2];
              if (element && !element.skip) {
                elements2.push({
                  element,
                  datasetIndex: meta.index,
                  index: index2
                });
              }
            });
            return elements2;
          },
          dataset(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            const axis = options.axis || "xy";
            const includeInvisible = options.includeInvisible || false;
            let items = options.intersect ? getIntersectItems(chart, position, axis, useFinalPosition, includeInvisible) : getNearestItems(chart, position, axis, false, useFinalPosition, includeInvisible);
            if (items.length > 0) {
              const datasetIndex = items[0].datasetIndex;
              const data = chart.getDatasetMeta(datasetIndex).data;
              items = [];
              for (let i2 = 0; i2 < data.length; ++i2) {
                items.push({
                  element: data[i2],
                  datasetIndex,
                  index: i2
                });
              }
            }
            return items;
          },
          point(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            const axis = options.axis || "xy";
            const includeInvisible = options.includeInvisible || false;
            return getIntersectItems(chart, position, axis, useFinalPosition, includeInvisible);
          },
          nearest(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            const axis = options.axis || "xy";
            const includeInvisible = options.includeInvisible || false;
            return getNearestItems(chart, position, axis, options.intersect, useFinalPosition, includeInvisible);
          },
          x(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            return getAxisItems(chart, position, "x", options.intersect, useFinalPosition);
          },
          y(chart, e, options, useFinalPosition) {
            const position = getRelativePosition(e, chart);
            return getAxisItems(chart, position, "y", options.intersect, useFinalPosition);
          }
        }
      };
      STATIC_POSITIONS = [
        "left",
        "top",
        "right",
        "bottom"
      ];
      layouts = {
        addBox(chart, item) {
          if (!chart.boxes) {
            chart.boxes = [];
          }
          item.fullSize = item.fullSize || false;
          item.position = item.position || "top";
          item.weight = item.weight || 0;
          item._layers = item._layers || function() {
            return [
              {
                z: 0,
                draw(chartArea) {
                  item.draw(chartArea);
                }
              }
            ];
          };
          chart.boxes.push(item);
        },
        removeBox(chart, layoutItem) {
          const index2 = chart.boxes ? chart.boxes.indexOf(layoutItem) : -1;
          if (index2 !== -1) {
            chart.boxes.splice(index2, 1);
          }
        },
        configure(chart, item, options) {
          item.fullSize = options.fullSize;
          item.position = options.position;
          item.weight = options.weight;
        },
        update(chart, width, height, minPadding) {
          if (!chart) {
            return;
          }
          const padding = toPadding(chart.options.layout.padding);
          const availableWidth = Math.max(width - padding.width, 0);
          const availableHeight = Math.max(height - padding.height, 0);
          const boxes = buildLayoutBoxes(chart.boxes);
          const verticalBoxes = boxes.vertical;
          const horizontalBoxes = boxes.horizontal;
          each(chart.boxes, (box) => {
            if (typeof box.beforeLayout === "function") {
              box.beforeLayout();
            }
          });
          const visibleVerticalBoxCount = verticalBoxes.reduce((total, wrap) => wrap.box.options && wrap.box.options.display === false ? total : total + 1, 0) || 1;
          const params = Object.freeze({
            outerWidth: width,
            outerHeight: height,
            padding,
            availableWidth,
            availableHeight,
            vBoxMaxWidth: availableWidth / 2 / visibleVerticalBoxCount,
            hBoxMaxHeight: availableHeight / 2
          });
          const maxPadding = Object.assign({}, padding);
          updateMaxPadding(maxPadding, toPadding(minPadding));
          const chartArea = Object.assign({
            maxPadding,
            w: availableWidth,
            h: availableHeight,
            x: padding.left,
            y: padding.top
          }, padding);
          const stacks = setLayoutDims(verticalBoxes.concat(horizontalBoxes), params);
          fitBoxes(boxes.fullSize, chartArea, params, stacks);
          fitBoxes(verticalBoxes, chartArea, params, stacks);
          if (fitBoxes(horizontalBoxes, chartArea, params, stacks)) {
            fitBoxes(verticalBoxes, chartArea, params, stacks);
          }
          handleMaxPadding(chartArea);
          placeBoxes(boxes.leftAndTop, chartArea, params, stacks);
          chartArea.x += chartArea.w;
          chartArea.y += chartArea.h;
          placeBoxes(boxes.rightAndBottom, chartArea, params, stacks);
          chart.chartArea = {
            left: chartArea.left,
            top: chartArea.top,
            right: chartArea.left + chartArea.w,
            bottom: chartArea.top + chartArea.h,
            height: chartArea.h,
            width: chartArea.w
          };
          each(boxes.chartArea, (layout) => {
            const box = layout.box;
            Object.assign(box, chart.chartArea);
            box.update(chartArea.w, chartArea.h, {
              left: 0,
              top: 0,
              right: 0,
              bottom: 0
            });
          });
        }
      };
      BasePlatform = class {
        acquireContext(canvas, aspectRatio) {
        }
        releaseContext(context) {
          return false;
        }
        addEventListener(chart, type, listener) {
        }
        removeEventListener(chart, type, listener) {
        }
        getDevicePixelRatio() {
          return 1;
        }
        getMaximumSize(element, width, height, aspectRatio) {
          width = Math.max(0, width || element.width);
          height = height || element.height;
          return {
            width,
            height: Math.max(0, aspectRatio ? Math.floor(width / aspectRatio) : height)
          };
        }
        isAttached(canvas) {
          return true;
        }
        updateConfig(config) {
        }
      };
      BasicPlatform = class extends BasePlatform {
        acquireContext(item) {
          return item && item.getContext && item.getContext("2d") || null;
        }
        updateConfig(config) {
          config.options.animation = false;
        }
      };
      EXPANDO_KEY = "$chartjs";
      EVENT_TYPES = {
        touchstart: "mousedown",
        touchmove: "mousemove",
        touchend: "mouseup",
        pointerenter: "mouseenter",
        pointerdown: "mousedown",
        pointermove: "mousemove",
        pointerup: "mouseup",
        pointerleave: "mouseout",
        pointerout: "mouseout"
      };
      isNullOrEmpty = (value) => value === null || value === "";
      eventListenerOptions = supportsEventListenerOptions ? {
        passive: true
      } : false;
      drpListeningCharts = /* @__PURE__ */ new Map();
      oldDevicePixelRatio = 0;
      DomPlatform = class extends BasePlatform {
        acquireContext(canvas, aspectRatio) {
          const context = canvas && canvas.getContext && canvas.getContext("2d");
          if (context && context.canvas === canvas) {
            initCanvas(canvas, aspectRatio);
            return context;
          }
          return null;
        }
        releaseContext(context) {
          const canvas = context.canvas;
          if (!canvas[EXPANDO_KEY]) {
            return false;
          }
          const initial = canvas[EXPANDO_KEY].initial;
          [
            "height",
            "width"
          ].forEach((prop) => {
            const value = initial[prop];
            if (isNullOrUndef(value)) {
              canvas.removeAttribute(prop);
            } else {
              canvas.setAttribute(prop, value);
            }
          });
          const style = initial.style || {};
          Object.keys(style).forEach((key) => {
            canvas.style[key] = style[key];
          });
          canvas.width = canvas.width;
          delete canvas[EXPANDO_KEY];
          return true;
        }
        addEventListener(chart, type, listener) {
          this.removeEventListener(chart, type);
          const proxies = chart.$proxies || (chart.$proxies = {});
          const handlers = {
            attach: createAttachObserver,
            detach: createDetachObserver,
            resize: createResizeObserver
          };
          const handler = handlers[type] || createProxyAndListen;
          proxies[type] = handler(chart, type, listener);
        }
        removeEventListener(chart, type) {
          const proxies = chart.$proxies || (chart.$proxies = {});
          const proxy = proxies[type];
          if (!proxy) {
            return;
          }
          const handlers = {
            attach: releaseObserver,
            detach: releaseObserver,
            resize: releaseObserver
          };
          const handler = handlers[type] || removeListener;
          handler(chart, type, proxy);
          proxies[type] = void 0;
        }
        getDevicePixelRatio() {
          return window.devicePixelRatio;
        }
        getMaximumSize(canvas, width, height, aspectRatio) {
          return getMaximumSize(canvas, width, height, aspectRatio);
        }
        isAttached(canvas) {
          const container = canvas && _getParentNode(canvas);
          return !!(container && container.isConnected);
        }
      };
      Element = class {
        static defaults = {};
        static defaultRoutes = void 0;
        x;
        y;
        active = false;
        options;
        $animations;
        tooltipPosition(useFinalPosition) {
          const { x, y } = this.getProps([
            "x",
            "y"
          ], useFinalPosition);
          return {
            x,
            y
          };
        }
        hasValue() {
          return isNumber(this.x) && isNumber(this.y);
        }
        getProps(props, final) {
          const anims = this.$animations;
          if (!final || !anims) {
            return this;
          }
          const ret = {};
          props.forEach((prop) => {
            ret[prop] = anims[prop] && anims[prop].active() ? anims[prop]._to : this[prop];
          });
          return ret;
        }
      };
      reverseAlign = (align) => align === "left" ? "right" : align === "right" ? "left" : align;
      offsetFromEdge = (scale, edge, offset) => edge === "top" || edge === "left" ? scale[edge] + offset : scale[edge] - offset;
      getTicksLimit = (ticksLength, maxTicksLimit) => Math.min(maxTicksLimit || ticksLength, ticksLength);
      Scale = class _Scale extends Element {
        constructor(cfg) {
          super();
          this.id = cfg.id;
          this.type = cfg.type;
          this.options = void 0;
          this.ctx = cfg.ctx;
          this.chart = cfg.chart;
          this.top = void 0;
          this.bottom = void 0;
          this.left = void 0;
          this.right = void 0;
          this.width = void 0;
          this.height = void 0;
          this._margins = {
            left: 0,
            right: 0,
            top: 0,
            bottom: 0
          };
          this.maxWidth = void 0;
          this.maxHeight = void 0;
          this.paddingTop = void 0;
          this.paddingBottom = void 0;
          this.paddingLeft = void 0;
          this.paddingRight = void 0;
          this.axis = void 0;
          this.labelRotation = void 0;
          this.min = void 0;
          this.max = void 0;
          this._range = void 0;
          this.ticks = [];
          this._gridLineItems = null;
          this._labelItems = null;
          this._labelSizes = null;
          this._length = 0;
          this._maxLength = 0;
          this._longestTextCache = {};
          this._startPixel = void 0;
          this._endPixel = void 0;
          this._reversePixels = false;
          this._userMax = void 0;
          this._userMin = void 0;
          this._suggestedMax = void 0;
          this._suggestedMin = void 0;
          this._ticksLength = 0;
          this._borderValue = 0;
          this._cache = {};
          this._dataLimitsCached = false;
          this.$context = void 0;
        }
        init(options) {
          this.options = options.setContext(this.getContext());
          this.axis = options.axis;
          this._userMin = this.parse(options.min);
          this._userMax = this.parse(options.max);
          this._suggestedMin = this.parse(options.suggestedMin);
          this._suggestedMax = this.parse(options.suggestedMax);
        }
        parse(raw, index2) {
          return raw;
        }
        getUserBounds() {
          let { _userMin, _userMax, _suggestedMin, _suggestedMax } = this;
          _userMin = finiteOrDefault(_userMin, Number.POSITIVE_INFINITY);
          _userMax = finiteOrDefault(_userMax, Number.NEGATIVE_INFINITY);
          _suggestedMin = finiteOrDefault(_suggestedMin, Number.POSITIVE_INFINITY);
          _suggestedMax = finiteOrDefault(_suggestedMax, Number.NEGATIVE_INFINITY);
          return {
            min: finiteOrDefault(_userMin, _suggestedMin),
            max: finiteOrDefault(_userMax, _suggestedMax),
            minDefined: isNumberFinite(_userMin),
            maxDefined: isNumberFinite(_userMax)
          };
        }
        getMinMax(canStack) {
          let { min, max, minDefined, maxDefined } = this.getUserBounds();
          let range;
          if (minDefined && maxDefined) {
            return {
              min,
              max
            };
          }
          const metas = this.getMatchingVisibleMetas();
          for (let i2 = 0, ilen = metas.length; i2 < ilen; ++i2) {
            range = metas[i2].controller.getMinMax(this, canStack);
            if (!minDefined) {
              min = Math.min(min, range.min);
            }
            if (!maxDefined) {
              max = Math.max(max, range.max);
            }
          }
          min = maxDefined && min > max ? max : min;
          max = minDefined && min > max ? min : max;
          return {
            min: finiteOrDefault(min, finiteOrDefault(max, min)),
            max: finiteOrDefault(max, finiteOrDefault(min, max))
          };
        }
        getPadding() {
          return {
            left: this.paddingLeft || 0,
            top: this.paddingTop || 0,
            right: this.paddingRight || 0,
            bottom: this.paddingBottom || 0
          };
        }
        getTicks() {
          return this.ticks;
        }
        getLabels() {
          const data = this.chart.data;
          return this.options.labels || (this.isHorizontal() ? data.xLabels : data.yLabels) || data.labels || [];
        }
        getLabelItems(chartArea = this.chart.chartArea) {
          const items = this._labelItems || (this._labelItems = this._computeLabelItems(chartArea));
          return items;
        }
        beforeLayout() {
          this._cache = {};
          this._dataLimitsCached = false;
        }
        beforeUpdate() {
          callback(this.options.beforeUpdate, [
            this
          ]);
        }
        update(maxWidth, maxHeight, margins) {
          const { beginAtZero, grace, ticks: tickOpts } = this.options;
          const sampleSize = tickOpts.sampleSize;
          this.beforeUpdate();
          this.maxWidth = maxWidth;
          this.maxHeight = maxHeight;
          this._margins = margins = Object.assign({
            left: 0,
            right: 0,
            top: 0,
            bottom: 0
          }, margins);
          this.ticks = null;
          this._labelSizes = null;
          this._gridLineItems = null;
          this._labelItems = null;
          this.beforeSetDimensions();
          this.setDimensions();
          this.afterSetDimensions();
          this._maxLength = this.isHorizontal() ? this.width + margins.left + margins.right : this.height + margins.top + margins.bottom;
          if (!this._dataLimitsCached) {
            this.beforeDataLimits();
            this.determineDataLimits();
            this.afterDataLimits();
            const range = _addGrace(this, grace, beginAtZero);
            const { minDefined, maxDefined } = this.getUserBounds();
            this._range = {
              min: minDefined ? this.min : range.min,
              max: maxDefined ? this.max : range.max
            };
            this._dataLimitsCached = true;
          }
          this.beforeBuildTicks();
          this.ticks = this.buildTicks() || [];
          this.afterBuildTicks();
          const samplingEnabled = sampleSize < this.ticks.length;
          this._convertTicksToLabels(samplingEnabled ? sample(this.ticks, sampleSize) : this.ticks);
          this.configure();
          this.beforeCalculateLabelRotation();
          this.calculateLabelRotation();
          this.afterCalculateLabelRotation();
          if (tickOpts.display && (tickOpts.autoSkip || tickOpts.source === "auto")) {
            this.ticks = autoSkip(this, this.ticks);
            this._labelSizes = null;
            this.afterAutoSkip();
          }
          if (samplingEnabled) {
            this._convertTicksToLabels(this.ticks);
          }
          this.beforeFit();
          this.fit();
          this.afterFit();
          this.afterUpdate();
        }
        configure() {
          let reversePixels = this.options.reverse;
          let startPixel, endPixel;
          if (this.isHorizontal()) {
            startPixel = this.left;
            endPixel = this.right;
          } else {
            startPixel = this.top;
            endPixel = this.bottom;
            reversePixels = !reversePixels;
          }
          this._startPixel = startPixel;
          this._endPixel = endPixel;
          this._reversePixels = reversePixels;
          this._length = endPixel - startPixel;
          this._alignToPixels = this.options.alignToPixels;
        }
        afterUpdate() {
          callback(this.options.afterUpdate, [
            this
          ]);
        }
        beforeSetDimensions() {
          callback(this.options.beforeSetDimensions, [
            this
          ]);
        }
        setDimensions() {
          if (this.isHorizontal()) {
            this.width = this.maxWidth;
            this.left = 0;
            this.right = this.width;
          } else {
            this.height = this.maxHeight;
            this.top = 0;
            this.bottom = this.height;
          }
          this.paddingLeft = 0;
          this.paddingTop = 0;
          this.paddingRight = 0;
          this.paddingBottom = 0;
        }
        afterSetDimensions() {
          callback(this.options.afterSetDimensions, [
            this
          ]);
        }
        _callHooks(name) {
          this.chart.notifyPlugins(name, this.getContext());
          callback(this.options[name], [
            this
          ]);
        }
        beforeDataLimits() {
          this._callHooks("beforeDataLimits");
        }
        determineDataLimits() {
        }
        afterDataLimits() {
          this._callHooks("afterDataLimits");
        }
        beforeBuildTicks() {
          this._callHooks("beforeBuildTicks");
        }
        buildTicks() {
          return [];
        }
        afterBuildTicks() {
          this._callHooks("afterBuildTicks");
        }
        beforeTickToLabelConversion() {
          callback(this.options.beforeTickToLabelConversion, [
            this
          ]);
        }
        generateTickLabels(ticks) {
          const tickOpts = this.options.ticks;
          let i2, ilen, tick;
          for (i2 = 0, ilen = ticks.length; i2 < ilen; i2++) {
            tick = ticks[i2];
            tick.label = callback(tickOpts.callback, [
              tick.value,
              i2,
              ticks
            ], this);
          }
        }
        afterTickToLabelConversion() {
          callback(this.options.afterTickToLabelConversion, [
            this
          ]);
        }
        beforeCalculateLabelRotation() {
          callback(this.options.beforeCalculateLabelRotation, [
            this
          ]);
        }
        calculateLabelRotation() {
          const options = this.options;
          const tickOpts = options.ticks;
          const numTicks = getTicksLimit(this.ticks.length, options.ticks.maxTicksLimit);
          const minRotation = tickOpts.minRotation || 0;
          const maxRotation = tickOpts.maxRotation;
          let labelRotation = minRotation;
          let tickWidth, maxHeight, maxLabelDiagonal;
          if (!this._isVisible() || !tickOpts.display || minRotation >= maxRotation || numTicks <= 1 || !this.isHorizontal()) {
            this.labelRotation = minRotation;
            return;
          }
          const labelSizes = this._getLabelSizes();
          const maxLabelWidth = labelSizes.widest.width;
          const maxLabelHeight = labelSizes.highest.height;
          const maxWidth = _limitValue(this.chart.width - maxLabelWidth, 0, this.maxWidth);
          tickWidth = options.offset ? this.maxWidth / numTicks : maxWidth / (numTicks - 1);
          if (maxLabelWidth + 6 > tickWidth) {
            tickWidth = maxWidth / (numTicks - (options.offset ? 0.5 : 1));
            maxHeight = this.maxHeight - getTickMarkLength(options.grid) - tickOpts.padding - getTitleHeight(options.title, this.chart.options.font);
            maxLabelDiagonal = Math.sqrt(maxLabelWidth * maxLabelWidth + maxLabelHeight * maxLabelHeight);
            labelRotation = toDegrees(Math.min(Math.asin(_limitValue((labelSizes.highest.height + 6) / tickWidth, -1, 1)), Math.asin(_limitValue(maxHeight / maxLabelDiagonal, -1, 1)) - Math.asin(_limitValue(maxLabelHeight / maxLabelDiagonal, -1, 1))));
            labelRotation = Math.max(minRotation, Math.min(maxRotation, labelRotation));
          }
          this.labelRotation = labelRotation;
        }
        afterCalculateLabelRotation() {
          callback(this.options.afterCalculateLabelRotation, [
            this
          ]);
        }
        afterAutoSkip() {
        }
        beforeFit() {
          callback(this.options.beforeFit, [
            this
          ]);
        }
        fit() {
          const minSize = {
            width: 0,
            height: 0
          };
          const { chart, options: { ticks: tickOpts, title: titleOpts, grid: gridOpts } } = this;
          const display = this._isVisible();
          const isHorizontal = this.isHorizontal();
          if (display) {
            const titleHeight = getTitleHeight(titleOpts, chart.options.font);
            if (isHorizontal) {
              minSize.width = this.maxWidth;
              minSize.height = getTickMarkLength(gridOpts) + titleHeight;
            } else {
              minSize.height = this.maxHeight;
              minSize.width = getTickMarkLength(gridOpts) + titleHeight;
            }
            if (tickOpts.display && this.ticks.length) {
              const { first, last, widest, highest } = this._getLabelSizes();
              const tickPadding = tickOpts.padding * 2;
              const angleRadians = toRadians(this.labelRotation);
              const cos = Math.cos(angleRadians);
              const sin = Math.sin(angleRadians);
              if (isHorizontal) {
                const labelHeight = tickOpts.mirror ? 0 : sin * widest.width + cos * highest.height;
                minSize.height = Math.min(this.maxHeight, minSize.height + labelHeight + tickPadding);
              } else {
                const labelWidth = tickOpts.mirror ? 0 : cos * widest.width + sin * highest.height;
                minSize.width = Math.min(this.maxWidth, minSize.width + labelWidth + tickPadding);
              }
              this._calculatePadding(first, last, sin, cos);
            }
          }
          this._handleMargins();
          if (isHorizontal) {
            this.width = this._length = chart.width - this._margins.left - this._margins.right;
            this.height = minSize.height;
          } else {
            this.width = minSize.width;
            this.height = this._length = chart.height - this._margins.top - this._margins.bottom;
          }
        }
        _calculatePadding(first, last, sin, cos) {
          const { ticks: { align, padding }, position } = this.options;
          const isRotated = this.labelRotation !== 0;
          const labelsBelowTicks = position !== "top" && this.axis === "x";
          if (this.isHorizontal()) {
            const offsetLeft = this.getPixelForTick(0) - this.left;
            const offsetRight = this.right - this.getPixelForTick(this.ticks.length - 1);
            let paddingLeft = 0;
            let paddingRight = 0;
            if (isRotated) {
              if (labelsBelowTicks) {
                paddingLeft = cos * first.width;
                paddingRight = sin * last.height;
              } else {
                paddingLeft = sin * first.height;
                paddingRight = cos * last.width;
              }
            } else if (align === "start") {
              paddingRight = last.width;
            } else if (align === "end") {
              paddingLeft = first.width;
            } else if (align !== "inner") {
              paddingLeft = first.width / 2;
              paddingRight = last.width / 2;
            }
            this.paddingLeft = Math.max((paddingLeft - offsetLeft + padding) * this.width / (this.width - offsetLeft), 0);
            this.paddingRight = Math.max((paddingRight - offsetRight + padding) * this.width / (this.width - offsetRight), 0);
          } else {
            let paddingTop = last.height / 2;
            let paddingBottom = first.height / 2;
            if (align === "start") {
              paddingTop = 0;
              paddingBottom = first.height;
            } else if (align === "end") {
              paddingTop = last.height;
              paddingBottom = 0;
            }
            this.paddingTop = paddingTop + padding;
            this.paddingBottom = paddingBottom + padding;
          }
        }
        _handleMargins() {
          if (this._margins) {
            this._margins.left = Math.max(this.paddingLeft, this._margins.left);
            this._margins.top = Math.max(this.paddingTop, this._margins.top);
            this._margins.right = Math.max(this.paddingRight, this._margins.right);
            this._margins.bottom = Math.max(this.paddingBottom, this._margins.bottom);
          }
        }
        afterFit() {
          callback(this.options.afterFit, [
            this
          ]);
        }
        isHorizontal() {
          const { axis, position } = this.options;
          return position === "top" || position === "bottom" || axis === "x";
        }
        isFullSize() {
          return this.options.fullSize;
        }
        _convertTicksToLabels(ticks) {
          this.beforeTickToLabelConversion();
          this.generateTickLabels(ticks);
          let i2, ilen;
          for (i2 = 0, ilen = ticks.length; i2 < ilen; i2++) {
            if (isNullOrUndef(ticks[i2].label)) {
              ticks.splice(i2, 1);
              ilen--;
              i2--;
            }
          }
          this.afterTickToLabelConversion();
        }
        _getLabelSizes() {
          let labelSizes = this._labelSizes;
          if (!labelSizes) {
            const sampleSize = this.options.ticks.sampleSize;
            let ticks = this.ticks;
            if (sampleSize < ticks.length) {
              ticks = sample(ticks, sampleSize);
            }
            this._labelSizes = labelSizes = this._computeLabelSizes(ticks, ticks.length, this.options.ticks.maxTicksLimit);
          }
          return labelSizes;
        }
        _computeLabelSizes(ticks, length, maxTicksLimit) {
          const { ctx, _longestTextCache: caches } = this;
          const widths = [];
          const heights = [];
          const increment = Math.floor(length / getTicksLimit(length, maxTicksLimit));
          let widestLabelSize = 0;
          let highestLabelSize = 0;
          let i2, j, jlen, label, tickFont, fontString, cache, lineHeight, width, height, nestedLabel;
          for (i2 = 0; i2 < length; i2 += increment) {
            label = ticks[i2].label;
            tickFont = this._resolveTickFontOptions(i2);
            ctx.font = fontString = tickFont.string;
            cache = caches[fontString] = caches[fontString] || {
              data: {},
              gc: []
            };
            lineHeight = tickFont.lineHeight;
            width = height = 0;
            if (!isNullOrUndef(label) && !isArray(label)) {
              width = _measureText(ctx, cache.data, cache.gc, width, label);
              height = lineHeight;
            } else if (isArray(label)) {
              for (j = 0, jlen = label.length; j < jlen; ++j) {
                nestedLabel = label[j];
                if (!isNullOrUndef(nestedLabel) && !isArray(nestedLabel)) {
                  width = _measureText(ctx, cache.data, cache.gc, width, nestedLabel);
                  height += lineHeight;
                }
              }
            }
            widths.push(width);
            heights.push(height);
            widestLabelSize = Math.max(width, widestLabelSize);
            highestLabelSize = Math.max(height, highestLabelSize);
          }
          garbageCollect(caches, length);
          const widest = widths.indexOf(widestLabelSize);
          const highest = heights.indexOf(highestLabelSize);
          const valueAt = (idx) => ({
            width: widths[idx] || 0,
            height: heights[idx] || 0
          });
          return {
            first: valueAt(0),
            last: valueAt(length - 1),
            widest: valueAt(widest),
            highest: valueAt(highest),
            widths,
            heights
          };
        }
        getLabelForValue(value) {
          return value;
        }
        getPixelForValue(value, index2) {
          return NaN;
        }
        getValueForPixel(pixel) {
        }
        getPixelForTick(index2) {
          const ticks = this.ticks;
          if (index2 < 0 || index2 > ticks.length - 1) {
            return null;
          }
          return this.getPixelForValue(ticks[index2].value);
        }
        getPixelForDecimal(decimal) {
          if (this._reversePixels) {
            decimal = 1 - decimal;
          }
          const pixel = this._startPixel + decimal * this._length;
          return _int16Range(this._alignToPixels ? _alignPixel(this.chart, pixel, 0) : pixel);
        }
        getDecimalForPixel(pixel) {
          const decimal = (pixel - this._startPixel) / this._length;
          return this._reversePixels ? 1 - decimal : decimal;
        }
        getBasePixel() {
          return this.getPixelForValue(this.getBaseValue());
        }
        getBaseValue() {
          const { min, max } = this;
          return min < 0 && max < 0 ? max : min > 0 && max > 0 ? min : 0;
        }
        getContext(index2) {
          const ticks = this.ticks || [];
          if (index2 >= 0 && index2 < ticks.length) {
            const tick = ticks[index2];
            return tick.$context || (tick.$context = createTickContext(this.getContext(), index2, tick));
          }
          return this.$context || (this.$context = createScaleContext(this.chart.getContext(), this));
        }
        _tickSize() {
          const optionTicks = this.options.ticks;
          const rot = toRadians(this.labelRotation);
          const cos = Math.abs(Math.cos(rot));
          const sin = Math.abs(Math.sin(rot));
          const labelSizes = this._getLabelSizes();
          const padding = optionTicks.autoSkipPadding || 0;
          const w = labelSizes ? labelSizes.widest.width + padding : 0;
          const h = labelSizes ? labelSizes.highest.height + padding : 0;
          return this.isHorizontal() ? h * cos > w * sin ? w / cos : h / sin : h * sin < w * cos ? h / cos : w / sin;
        }
        _isVisible() {
          const display = this.options.display;
          if (display !== "auto") {
            return !!display;
          }
          return this.getMatchingVisibleMetas().length > 0;
        }
        _computeGridLineItems(chartArea) {
          const axis = this.axis;
          const chart = this.chart;
          const options = this.options;
          const { grid, position, border } = options;
          const offset = grid.offset;
          const isHorizontal = this.isHorizontal();
          const ticks = this.ticks;
          const ticksLength = ticks.length + (offset ? 1 : 0);
          const tl = getTickMarkLength(grid);
          const items = [];
          const borderOpts = border.setContext(this.getContext());
          const axisWidth = borderOpts.display ? borderOpts.width : 0;
          const axisHalfWidth = axisWidth / 2;
          const alignBorderValue = function(pixel) {
            return _alignPixel(chart, pixel, axisWidth);
          };
          let borderValue, i2, lineValue, alignedLineValue;
          let tx1, ty1, tx2, ty2, x1, y1, x2, y2;
          if (position === "top") {
            borderValue = alignBorderValue(this.bottom);
            ty1 = this.bottom - tl;
            ty2 = borderValue - axisHalfWidth;
            y1 = alignBorderValue(chartArea.top) + axisHalfWidth;
            y2 = chartArea.bottom;
          } else if (position === "bottom") {
            borderValue = alignBorderValue(this.top);
            y1 = chartArea.top;
            y2 = alignBorderValue(chartArea.bottom) - axisHalfWidth;
            ty1 = borderValue + axisHalfWidth;
            ty2 = this.top + tl;
          } else if (position === "left") {
            borderValue = alignBorderValue(this.right);
            tx1 = this.right - tl;
            tx2 = borderValue - axisHalfWidth;
            x1 = alignBorderValue(chartArea.left) + axisHalfWidth;
            x2 = chartArea.right;
          } else if (position === "right") {
            borderValue = alignBorderValue(this.left);
            x1 = chartArea.left;
            x2 = alignBorderValue(chartArea.right) - axisHalfWidth;
            tx1 = borderValue + axisHalfWidth;
            tx2 = this.left + tl;
          } else if (axis === "x") {
            if (position === "center") {
              borderValue = alignBorderValue((chartArea.top + chartArea.bottom) / 2 + 0.5);
            } else if (isObject(position)) {
              const positionAxisID = Object.keys(position)[0];
              const value = position[positionAxisID];
              borderValue = alignBorderValue(this.chart.scales[positionAxisID].getPixelForValue(value));
            }
            y1 = chartArea.top;
            y2 = chartArea.bottom;
            ty1 = borderValue + axisHalfWidth;
            ty2 = ty1 + tl;
          } else if (axis === "y") {
            if (position === "center") {
              borderValue = alignBorderValue((chartArea.left + chartArea.right) / 2);
            } else if (isObject(position)) {
              const positionAxisID = Object.keys(position)[0];
              const value = position[positionAxisID];
              borderValue = alignBorderValue(this.chart.scales[positionAxisID].getPixelForValue(value));
            }
            tx1 = borderValue - axisHalfWidth;
            tx2 = tx1 - tl;
            x1 = chartArea.left;
            x2 = chartArea.right;
          }
          const limit = valueOrDefault(options.ticks.maxTicksLimit, ticksLength);
          const step = Math.max(1, Math.ceil(ticksLength / limit));
          for (i2 = 0; i2 < ticksLength; i2 += step) {
            const context = this.getContext(i2);
            const optsAtIndex = grid.setContext(context);
            const optsAtIndexBorder = border.setContext(context);
            const lineWidth = optsAtIndex.lineWidth;
            const lineColor = optsAtIndex.color;
            const borderDash = optsAtIndexBorder.dash || [];
            const borderDashOffset = optsAtIndexBorder.dashOffset;
            const tickWidth = optsAtIndex.tickWidth;
            const tickColor = optsAtIndex.tickColor;
            const tickBorderDash = optsAtIndex.tickBorderDash || [];
            const tickBorderDashOffset = optsAtIndex.tickBorderDashOffset;
            lineValue = getPixelForGridLine(this, i2, offset);
            if (lineValue === void 0) {
              continue;
            }
            alignedLineValue = _alignPixel(chart, lineValue, lineWidth);
            if (isHorizontal) {
              tx1 = tx2 = x1 = x2 = alignedLineValue;
            } else {
              ty1 = ty2 = y1 = y2 = alignedLineValue;
            }
            items.push({
              tx1,
              ty1,
              tx2,
              ty2,
              x1,
              y1,
              x2,
              y2,
              width: lineWidth,
              color: lineColor,
              borderDash,
              borderDashOffset,
              tickWidth,
              tickColor,
              tickBorderDash,
              tickBorderDashOffset
            });
          }
          this._ticksLength = ticksLength;
          this._borderValue = borderValue;
          return items;
        }
        _computeLabelItems(chartArea) {
          const axis = this.axis;
          const options = this.options;
          const { position, ticks: optionTicks } = options;
          const isHorizontal = this.isHorizontal();
          const ticks = this.ticks;
          const { align, crossAlign, padding, mirror } = optionTicks;
          const tl = getTickMarkLength(options.grid);
          const tickAndPadding = tl + padding;
          const hTickAndPadding = mirror ? -padding : tickAndPadding;
          const rotation = -toRadians(this.labelRotation);
          const items = [];
          let i2, ilen, tick, label, x, y, textAlign, pixel, font, lineHeight, lineCount, textOffset;
          let textBaseline = "middle";
          if (position === "top") {
            y = this.bottom - hTickAndPadding;
            textAlign = this._getXAxisLabelAlignment();
          } else if (position === "bottom") {
            y = this.top + hTickAndPadding;
            textAlign = this._getXAxisLabelAlignment();
          } else if (position === "left") {
            const ret = this._getYAxisLabelAlignment(tl);
            textAlign = ret.textAlign;
            x = ret.x;
          } else if (position === "right") {
            const ret = this._getYAxisLabelAlignment(tl);
            textAlign = ret.textAlign;
            x = ret.x;
          } else if (axis === "x") {
            if (position === "center") {
              y = (chartArea.top + chartArea.bottom) / 2 + tickAndPadding;
            } else if (isObject(position)) {
              const positionAxisID = Object.keys(position)[0];
              const value = position[positionAxisID];
              y = this.chart.scales[positionAxisID].getPixelForValue(value) + tickAndPadding;
            }
            textAlign = this._getXAxisLabelAlignment();
          } else if (axis === "y") {
            if (position === "center") {
              x = (chartArea.left + chartArea.right) / 2 - tickAndPadding;
            } else if (isObject(position)) {
              const positionAxisID = Object.keys(position)[0];
              const value = position[positionAxisID];
              x = this.chart.scales[positionAxisID].getPixelForValue(value);
            }
            textAlign = this._getYAxisLabelAlignment(tl).textAlign;
          }
          if (axis === "y") {
            if (align === "start") {
              textBaseline = "top";
            } else if (align === "end") {
              textBaseline = "bottom";
            }
          }
          const labelSizes = this._getLabelSizes();
          const lastTick = ticks.length - 1;
          const firstTickOnRight = lastTick > 0 && this.getPixelForTick(0) > this.getPixelForTick(lastTick);
          for (i2 = 0, ilen = ticks.length; i2 < ilen; ++i2) {
            tick = ticks[i2];
            label = tick.label;
            const optsAtIndex = optionTicks.setContext(this.getContext(i2));
            pixel = this.getPixelForTick(i2) + optionTicks.labelOffset;
            font = this._resolveTickFontOptions(i2);
            lineHeight = font.lineHeight;
            lineCount = isArray(label) ? label.length : 1;
            const halfCount = lineCount / 2;
            const color2 = optsAtIndex.color;
            const strokeColor = optsAtIndex.textStrokeColor;
            const strokeWidth = optsAtIndex.textStrokeWidth;
            let tickTextAlign = textAlign;
            if (isHorizontal) {
              x = pixel;
              if (textAlign === "inner") {
                if (i2 === ilen - 1) {
                  tickTextAlign = !firstTickOnRight ? "right" : "left";
                } else if (i2 === 0) {
                  tickTextAlign = !firstTickOnRight ? "left" : "right";
                } else {
                  tickTextAlign = "center";
                }
              }
              if (position === "top") {
                if (crossAlign === "near" || rotation !== 0) {
                  textOffset = -lineCount * lineHeight + lineHeight / 2;
                } else if (crossAlign === "center") {
                  textOffset = -labelSizes.highest.height / 2 - halfCount * lineHeight + lineHeight;
                } else {
                  textOffset = -labelSizes.highest.height + lineHeight / 2;
                }
              } else {
                if (crossAlign === "near" || rotation !== 0) {
                  textOffset = lineHeight / 2;
                } else if (crossAlign === "center") {
                  textOffset = labelSizes.highest.height / 2 - halfCount * lineHeight;
                } else {
                  textOffset = labelSizes.highest.height - lineCount * lineHeight;
                }
              }
              if (mirror) {
                textOffset *= -1;
              }
              if (rotation !== 0 && !optsAtIndex.showLabelBackdrop) {
                x += lineHeight / 2 * Math.sin(rotation);
              }
            } else {
              y = pixel;
              textOffset = (1 - lineCount) * lineHeight / 2;
            }
            let backdrop;
            if (optsAtIndex.showLabelBackdrop) {
              const labelPadding = toPadding(optsAtIndex.backdropPadding);
              const height = labelSizes.heights[i2];
              const width = labelSizes.widths[i2];
              let top = textOffset - labelPadding.top;
              let left = 0 - labelPadding.left;
              switch (textBaseline) {
                case "middle":
                  top -= height / 2;
                  break;
                case "bottom":
                  top -= height;
                  break;
              }
              switch (tickTextAlign) {
                case "center":
                  left -= width / 2;
                  break;
                case "right":
                  left -= width;
                  break;
              }
              backdrop = {
                left,
                top,
                width: width + labelPadding.width,
                height: height + labelPadding.height,
                color: optsAtIndex.backdropColor
              };
            }
            items.push({
              label,
              font,
              textOffset,
              options: {
                rotation,
                color: color2,
                strokeColor,
                strokeWidth,
                textAlign: tickTextAlign,
                textBaseline,
                translation: [
                  x,
                  y
                ],
                backdrop
              }
            });
          }
          return items;
        }
        _getXAxisLabelAlignment() {
          const { position, ticks } = this.options;
          const rotation = -toRadians(this.labelRotation);
          if (rotation) {
            return position === "top" ? "left" : "right";
          }
          let align = "center";
          if (ticks.align === "start") {
            align = "left";
          } else if (ticks.align === "end") {
            align = "right";
          } else if (ticks.align === "inner") {
            align = "inner";
          }
          return align;
        }
        _getYAxisLabelAlignment(tl) {
          const { position, ticks: { crossAlign, mirror, padding } } = this.options;
          const labelSizes = this._getLabelSizes();
          const tickAndPadding = tl + padding;
          const widest = labelSizes.widest.width;
          let textAlign;
          let x;
          if (position === "left") {
            if (mirror) {
              x = this.right + padding;
              if (crossAlign === "near") {
                textAlign = "left";
              } else if (crossAlign === "center") {
                textAlign = "center";
                x += widest / 2;
              } else {
                textAlign = "right";
                x += widest;
              }
            } else {
              x = this.right - tickAndPadding;
              if (crossAlign === "near") {
                textAlign = "right";
              } else if (crossAlign === "center") {
                textAlign = "center";
                x -= widest / 2;
              } else {
                textAlign = "left";
                x = this.left;
              }
            }
          } else if (position === "right") {
            if (mirror) {
              x = this.left + padding;
              if (crossAlign === "near") {
                textAlign = "right";
              } else if (crossAlign === "center") {
                textAlign = "center";
                x -= widest / 2;
              } else {
                textAlign = "left";
                x -= widest;
              }
            } else {
              x = this.left + tickAndPadding;
              if (crossAlign === "near") {
                textAlign = "left";
              } else if (crossAlign === "center") {
                textAlign = "center";
                x += widest / 2;
              } else {
                textAlign = "right";
                x = this.right;
              }
            }
          } else {
            textAlign = "right";
          }
          return {
            textAlign,
            x
          };
        }
        _computeLabelArea() {
          if (this.options.ticks.mirror) {
            return;
          }
          const chart = this.chart;
          const position = this.options.position;
          if (position === "left" || position === "right") {
            return {
              top: 0,
              left: this.left,
              bottom: chart.height,
              right: this.right
            };
          }
          if (position === "top" || position === "bottom") {
            return {
              top: this.top,
              left: 0,
              bottom: this.bottom,
              right: chart.width
            };
          }
        }
        drawBackground() {
          const { ctx, options: { backgroundColor }, left, top, width, height } = this;
          if (backgroundColor) {
            ctx.save();
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(left, top, width, height);
            ctx.restore();
          }
        }
        getLineWidthForValue(value) {
          const grid = this.options.grid;
          if (!this._isVisible() || !grid.display) {
            return 0;
          }
          const ticks = this.ticks;
          const index2 = ticks.findIndex((t) => t.value === value);
          if (index2 >= 0) {
            const opts = grid.setContext(this.getContext(index2));
            return opts.lineWidth;
          }
          return 0;
        }
        drawGrid(chartArea) {
          const grid = this.options.grid;
          const ctx = this.ctx;
          const items = this._gridLineItems || (this._gridLineItems = this._computeGridLineItems(chartArea));
          let i2, ilen;
          const drawLine = (p1, p2, style) => {
            if (!style.width || !style.color) {
              return;
            }
            ctx.save();
            ctx.lineWidth = style.width;
            ctx.strokeStyle = style.color;
            ctx.setLineDash(style.borderDash || []);
            ctx.lineDashOffset = style.borderDashOffset;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.restore();
          };
          if (grid.display) {
            for (i2 = 0, ilen = items.length; i2 < ilen; ++i2) {
              const item = items[i2];
              if (grid.drawOnChartArea) {
                drawLine({
                  x: item.x1,
                  y: item.y1
                }, {
                  x: item.x2,
                  y: item.y2
                }, item);
              }
              if (grid.drawTicks) {
                drawLine({
                  x: item.tx1,
                  y: item.ty1
                }, {
                  x: item.tx2,
                  y: item.ty2
                }, {
                  color: item.tickColor,
                  width: item.tickWidth,
                  borderDash: item.tickBorderDash,
                  borderDashOffset: item.tickBorderDashOffset
                });
              }
            }
          }
        }
        drawBorder() {
          const { chart, ctx, options: { border, grid } } = this;
          const borderOpts = border.setContext(this.getContext());
          const axisWidth = border.display ? borderOpts.width : 0;
          if (!axisWidth) {
            return;
          }
          const lastLineWidth = grid.setContext(this.getContext(0)).lineWidth;
          const borderValue = this._borderValue;
          let x1, x2, y1, y2;
          if (this.isHorizontal()) {
            x1 = _alignPixel(chart, this.left, axisWidth) - axisWidth / 2;
            x2 = _alignPixel(chart, this.right, lastLineWidth) + lastLineWidth / 2;
            y1 = y2 = borderValue;
          } else {
            y1 = _alignPixel(chart, this.top, axisWidth) - axisWidth / 2;
            y2 = _alignPixel(chart, this.bottom, lastLineWidth) + lastLineWidth / 2;
            x1 = x2 = borderValue;
          }
          ctx.save();
          ctx.lineWidth = borderOpts.width;
          ctx.strokeStyle = borderOpts.color;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        }
        drawLabels(chartArea) {
          const optionTicks = this.options.ticks;
          if (!optionTicks.display) {
            return;
          }
          const ctx = this.ctx;
          const area = this._computeLabelArea();
          if (area) {
            clipArea(ctx, area);
          }
          const items = this.getLabelItems(chartArea);
          for (const item of items) {
            const renderTextOptions = item.options;
            const tickFont = item.font;
            const label = item.label;
            const y = item.textOffset;
            renderText(ctx, label, 0, y, tickFont, renderTextOptions);
          }
          if (area) {
            unclipArea(ctx);
          }
        }
        drawTitle() {
          const { ctx, options: { position, title, reverse } } = this;
          if (!title.display) {
            return;
          }
          const font = toFont(title.font);
          const padding = toPadding(title.padding);
          const align = title.align;
          let offset = font.lineHeight / 2;
          if (position === "bottom" || position === "center" || isObject(position)) {
            offset += padding.bottom;
            if (isArray(title.text)) {
              offset += font.lineHeight * (title.text.length - 1);
            }
          } else {
            offset += padding.top;
          }
          const { titleX, titleY, maxWidth, rotation } = titleArgs(this, offset, position, align);
          renderText(ctx, title.text, 0, 0, font, {
            color: title.color,
            maxWidth,
            rotation,
            textAlign: titleAlign(align, position, reverse),
            textBaseline: "middle",
            translation: [
              titleX,
              titleY
            ],
            strokeColor: title.strokeColor,
            strokeWidth: title.strokeWidth
          });
        }
        draw(chartArea) {
          if (!this._isVisible()) {
            return;
          }
          this.drawBackground();
          this.drawGrid(chartArea);
          this.drawBorder();
          this.drawTitle();
          this.drawLabels(chartArea);
        }
        _layers() {
          const opts = this.options;
          const tz = opts.ticks && opts.ticks.z || 0;
          const gz = valueOrDefault(opts.grid && opts.grid.z, -1);
          const bz = valueOrDefault(opts.border && opts.border.z, 0);
          if (!this._isVisible() || this.draw !== _Scale.prototype.draw) {
            return [
              {
                z: tz,
                draw: (chartArea) => {
                  this.draw(chartArea);
                }
              }
            ];
          }
          return [
            {
              z: gz,
              draw: (chartArea) => {
                this.drawBackground();
                this.drawGrid(chartArea);
                this.drawTitle();
              }
            },
            {
              z: bz,
              draw: () => {
                this.drawBorder();
              }
            },
            {
              z: tz,
              draw: (chartArea) => {
                this.drawLabels(chartArea);
              }
            }
          ];
        }
        getMatchingVisibleMetas(type) {
          const metas = this.chart.getSortedVisibleDatasetMetas();
          const axisID = this.axis + "AxisID";
          const result = [];
          let i2, ilen;
          for (i2 = 0, ilen = metas.length; i2 < ilen; ++i2) {
            const meta = metas[i2];
            if (meta[axisID] === this.id && (!type || meta.type === type)) {
              result.push(meta);
            }
          }
          return result;
        }
        _resolveTickFontOptions(index2) {
          const opts = this.options.ticks.setContext(this.getContext(index2));
          return toFont(opts.font);
        }
        _maxDigits() {
          const fontSize = this._resolveTickFontOptions(0).lineHeight;
          return (this.isHorizontal() ? this.width : this.height) / fontSize;
        }
      };
      TypedRegistry = class {
        constructor(type, scope, override) {
          this.type = type;
          this.scope = scope;
          this.override = override;
          this.items = /* @__PURE__ */ Object.create(null);
        }
        isForType(type) {
          return Object.prototype.isPrototypeOf.call(this.type.prototype, type.prototype);
        }
        register(item) {
          const proto = Object.getPrototypeOf(item);
          let parentScope;
          if (isIChartComponent(proto)) {
            parentScope = this.register(proto);
          }
          const items = this.items;
          const id = item.id;
          const scope = this.scope + "." + id;
          if (!id) {
            throw new Error("class does not have id: " + item);
          }
          if (id in items) {
            return scope;
          }
          items[id] = item;
          registerDefaults(item, scope, parentScope);
          if (this.override) {
            defaults.override(item.id, item.overrides);
          }
          return scope;
        }
        get(id) {
          return this.items[id];
        }
        unregister(item) {
          const items = this.items;
          const id = item.id;
          const scope = this.scope;
          if (id in items) {
            delete items[id];
          }
          if (scope && id in defaults[scope]) {
            delete defaults[scope][id];
            if (this.override) {
              delete overrides[id];
            }
          }
        }
      };
      Registry = class {
        constructor() {
          this.controllers = new TypedRegistry(DatasetController, "datasets", true);
          this.elements = new TypedRegistry(Element, "elements");
          this.plugins = new TypedRegistry(Object, "plugins");
          this.scales = new TypedRegistry(Scale, "scales");
          this._typedRegistries = [
            this.controllers,
            this.scales,
            this.elements
          ];
        }
        add(...args) {
          this._each("register", args);
        }
        remove(...args) {
          this._each("unregister", args);
        }
        addControllers(...args) {
          this._each("register", args, this.controllers);
        }
        addElements(...args) {
          this._each("register", args, this.elements);
        }
        addPlugins(...args) {
          this._each("register", args, this.plugins);
        }
        addScales(...args) {
          this._each("register", args, this.scales);
        }
        getController(id) {
          return this._get(id, this.controllers, "controller");
        }
        getElement(id) {
          return this._get(id, this.elements, "element");
        }
        getPlugin(id) {
          return this._get(id, this.plugins, "plugin");
        }
        getScale(id) {
          return this._get(id, this.scales, "scale");
        }
        removeControllers(...args) {
          this._each("unregister", args, this.controllers);
        }
        removeElements(...args) {
          this._each("unregister", args, this.elements);
        }
        removePlugins(...args) {
          this._each("unregister", args, this.plugins);
        }
        removeScales(...args) {
          this._each("unregister", args, this.scales);
        }
        _each(method, args, typedRegistry) {
          [
            ...args
          ].forEach((arg) => {
            const reg = typedRegistry || this._getRegistryForType(arg);
            if (typedRegistry || reg.isForType(arg) || reg === this.plugins && arg.id) {
              this._exec(method, reg, arg);
            } else {
              each(arg, (item) => {
                const itemReg = typedRegistry || this._getRegistryForType(item);
                this._exec(method, itemReg, item);
              });
            }
          });
        }
        _exec(method, registry2, component2) {
          const camelMethod = _capitalize(method);
          callback(component2["before" + camelMethod], [], component2);
          registry2[method](component2);
          callback(component2["after" + camelMethod], [], component2);
        }
        _getRegistryForType(type) {
          for (let i2 = 0; i2 < this._typedRegistries.length; i2++) {
            const reg = this._typedRegistries[i2];
            if (reg.isForType(type)) {
              return reg;
            }
          }
          return this.plugins;
        }
        _get(id, typedRegistry, type) {
          const item = typedRegistry.get(id);
          if (item === void 0) {
            throw new Error('"' + id + '" is not a registered ' + type + ".");
          }
          return item;
        }
      };
      registry = /* @__PURE__ */ new Registry();
      PluginService = class {
        constructor() {
          this._init = void 0;
        }
        notify(chart, hook, args, filter) {
          if (hook === "beforeInit") {
            this._init = this._createDescriptors(chart, true);
            this._notify(this._init, chart, "install");
          }
          if (this._init === void 0) {
            return;
          }
          const descriptors2 = filter ? this._descriptors(chart).filter(filter) : this._descriptors(chart);
          const result = this._notify(descriptors2, chart, hook, args);
          if (hook === "afterDestroy") {
            this._notify(descriptors2, chart, "stop");
            this._notify(this._init, chart, "uninstall");
            this._init = void 0;
          }
          return result;
        }
        _notify(descriptors2, chart, hook, args) {
          args = args || {};
          for (const descriptor of descriptors2) {
            const plugin = descriptor.plugin;
            const method = plugin[hook];
            const params = [
              chart,
              args,
              descriptor.options
            ];
            if (callback(method, params, plugin) === false && args.cancelable) {
              return false;
            }
          }
          return true;
        }
        invalidate() {
          if (!isNullOrUndef(this._cache)) {
            this._oldCache = this._cache;
            this._cache = void 0;
          }
        }
        _descriptors(chart) {
          if (this._cache) {
            return this._cache;
          }
          const descriptors2 = this._cache = this._createDescriptors(chart);
          this._notifyStateChanges(chart);
          return descriptors2;
        }
        _createDescriptors(chart, all) {
          const config = chart && chart.config;
          const options = valueOrDefault(config.options && config.options.plugins, {});
          const plugins2 = allPlugins(config);
          return options === false && !all ? [] : createDescriptors(chart, plugins2, options, all);
        }
        _notifyStateChanges(chart) {
          const previousDescriptors = this._oldCache || [];
          const descriptors2 = this._cache;
          const diff = (a, b) => a.filter((x) => !b.some((y) => x.plugin.id === y.plugin.id));
          this._notify(diff(previousDescriptors, descriptors2), chart, "stop");
          this._notify(diff(descriptors2, previousDescriptors), chart, "start");
        }
      };
      keyCache = /* @__PURE__ */ new Map();
      keysCached = /* @__PURE__ */ new Set();
      addIfFound = (set2, obj, key) => {
        const opts = resolveObjectKey(obj, key);
        if (opts !== void 0) {
          set2.add(opts);
        }
      };
      Config = class {
        constructor(config) {
          this._config = initConfig(config);
          this._scopeCache = /* @__PURE__ */ new Map();
          this._resolverCache = /* @__PURE__ */ new Map();
        }
        get platform() {
          return this._config.platform;
        }
        get type() {
          return this._config.type;
        }
        set type(type) {
          this._config.type = type;
        }
        get data() {
          return this._config.data;
        }
        set data(data) {
          this._config.data = initData(data);
        }
        get options() {
          return this._config.options;
        }
        set options(options) {
          this._config.options = options;
        }
        get plugins() {
          return this._config.plugins;
        }
        update() {
          const config = this._config;
          this.clearCache();
          initOptions(config);
        }
        clearCache() {
          this._scopeCache.clear();
          this._resolverCache.clear();
        }
        datasetScopeKeys(datasetType) {
          return cachedKeys(datasetType, () => [
            [
              `datasets.${datasetType}`,
              ""
            ]
          ]);
        }
        datasetAnimationScopeKeys(datasetType, transition) {
          return cachedKeys(`${datasetType}.transition.${transition}`, () => [
            [
              `datasets.${datasetType}.transitions.${transition}`,
              `transitions.${transition}`
            ],
            [
              `datasets.${datasetType}`,
              ""
            ]
          ]);
        }
        datasetElementScopeKeys(datasetType, elementType) {
          return cachedKeys(`${datasetType}-${elementType}`, () => [
            [
              `datasets.${datasetType}.elements.${elementType}`,
              `datasets.${datasetType}`,
              `elements.${elementType}`,
              ""
            ]
          ]);
        }
        pluginScopeKeys(plugin) {
          const id = plugin.id;
          const type = this.type;
          return cachedKeys(`${type}-plugin-${id}`, () => [
            [
              `plugins.${id}`,
              ...plugin.additionalOptionScopes || []
            ]
          ]);
        }
        _cachedScopes(mainScope, resetCache) {
          const _scopeCache = this._scopeCache;
          let cache = _scopeCache.get(mainScope);
          if (!cache || resetCache) {
            cache = /* @__PURE__ */ new Map();
            _scopeCache.set(mainScope, cache);
          }
          return cache;
        }
        getOptionScopes(mainScope, keyLists, resetCache) {
          const { options, type } = this;
          const cache = this._cachedScopes(mainScope, resetCache);
          const cached = cache.get(keyLists);
          if (cached) {
            return cached;
          }
          const scopes = /* @__PURE__ */ new Set();
          keyLists.forEach((keys) => {
            if (mainScope) {
              scopes.add(mainScope);
              keys.forEach((key) => addIfFound(scopes, mainScope, key));
            }
            keys.forEach((key) => addIfFound(scopes, options, key));
            keys.forEach((key) => addIfFound(scopes, overrides[type] || {}, key));
            keys.forEach((key) => addIfFound(scopes, defaults, key));
            keys.forEach((key) => addIfFound(scopes, descriptors, key));
          });
          const array = Array.from(scopes);
          if (array.length === 0) {
            array.push(/* @__PURE__ */ Object.create(null));
          }
          if (keysCached.has(keyLists)) {
            cache.set(keyLists, array);
          }
          return array;
        }
        chartOptionScopes() {
          const { options, type } = this;
          return [
            options,
            overrides[type] || {},
            defaults.datasets[type] || {},
            {
              type
            },
            defaults,
            descriptors
          ];
        }
        resolveNamedOptions(scopes, names3, context, prefixes = [
          ""
        ]) {
          const result = {
            $shared: true
          };
          const { resolver, subPrefixes } = getResolver(this._resolverCache, scopes, prefixes);
          let options = resolver;
          if (needContext(resolver, names3)) {
            result.$shared = false;
            context = isFunction(context) ? context() : context;
            const subResolver = this.createResolver(scopes, context, subPrefixes);
            options = _attachContext(resolver, context, subResolver);
          }
          for (const prop of names3) {
            result[prop] = options[prop];
          }
          return result;
        }
        createResolver(scopes, context, prefixes = [
          ""
        ], descriptorDefaults) {
          const { resolver } = getResolver(this._resolverCache, scopes, prefixes);
          return isObject(context) ? _attachContext(resolver, context, void 0, descriptorDefaults) : resolver;
        }
      };
      hasFunction = (value) => isObject(value) && Object.getOwnPropertyNames(value).some((key) => isFunction(value[key]));
      version = "4.6.2";
      KNOWN_POSITIONS = [
        "top",
        "bottom",
        "left",
        "right",
        "chartArea"
      ];
      instances = {};
      getChart = (key) => {
        const canvas = getCanvas(key);
        return Object.values(instances).filter((c) => c.canvas === canvas).pop();
      };
      Chart = class {
        static defaults = defaults;
        static instances = instances;
        static overrides = overrides;
        static registry = registry;
        static version = version;
        static getChart = getChart;
        static register(...items) {
          registry.add(...items);
          invalidatePlugins();
        }
        static unregister(...items) {
          registry.remove(...items);
          invalidatePlugins();
        }
        constructor(item, userConfig) {
          const config = this.config = new Config(userConfig);
          const initialCanvas = getCanvas(item);
          const existingChart = getChart(initialCanvas);
          if (existingChart) {
            throw new Error("Canvas is already in use. Chart with ID '" + existingChart.id + "' must be destroyed before the canvas with ID '" + existingChart.canvas.id + "' can be reused.");
          }
          const options = config.createResolver(config.chartOptionScopes(), this.getContext());
          this.platform = new (config.platform || _detectPlatform(initialCanvas))();
          this.platform.updateConfig(config);
          const context = this.platform.acquireContext(initialCanvas, options.aspectRatio);
          const canvas = context && context.canvas;
          const height = canvas && canvas.height;
          const width = canvas && canvas.width;
          this.id = uid();
          this.ctx = context;
          this.canvas = canvas;
          this.width = width;
          this.height = height;
          this._options = options;
          this._aspectRatio = this.aspectRatio;
          this._layers = [];
          this._metasets = [];
          this._stacks = void 0;
          this.boxes = [];
          this.currentDevicePixelRatio = void 0;
          this.chartArea = void 0;
          this._active = [];
          this._lastEvent = void 0;
          this._listeners = {};
          this._responsiveListeners = void 0;
          this._sortedMetasets = [];
          this.scales = {};
          this._plugins = new PluginService();
          this.$proxies = {};
          this._hiddenIndices = {};
          this.attached = false;
          this._animationsDisabled = void 0;
          this.$context = void 0;
          this._doResize = debounce((mode) => this.update(mode), options.resizeDelay || 0);
          this._dataChanges = [];
          instances[this.id] = this;
          if (!context || !canvas) {
            console.error("Failed to create chart: can't acquire context from the given item");
            return;
          }
          animator.listen(this, "complete", onAnimationsComplete);
          animator.listen(this, "progress", onAnimationProgress);
          this._initialize();
          if (this.attached) {
            this.update();
          }
        }
        get aspectRatio() {
          const { options: { aspectRatio, maintainAspectRatio }, width, height, _aspectRatio } = this;
          if (!isNullOrUndef(aspectRatio)) {
            return aspectRatio;
          }
          if (maintainAspectRatio && _aspectRatio) {
            return _aspectRatio;
          }
          return height ? width / height : null;
        }
        get data() {
          return this.config.data;
        }
        set data(data) {
          this.config.data = data;
        }
        get options() {
          return this._options;
        }
        set options(options) {
          this.config.options = options;
        }
        get registry() {
          return registry;
        }
        _initialize() {
          this.notifyPlugins("beforeInit");
          if (this.options.responsive) {
            this.resize();
          } else {
            retinaScale(this, this.options.devicePixelRatio);
          }
          this.bindEvents();
          this.notifyPlugins("afterInit");
          return this;
        }
        clear() {
          clearCanvas(this.canvas, this.ctx);
          return this;
        }
        stop() {
          animator.stop(this);
          return this;
        }
        resize(width, height) {
          if (!animator.running(this)) {
            this._resize(width, height);
          } else {
            this._resizeBeforeDraw = {
              width,
              height
            };
          }
        }
        _resize(width, height) {
          const options = this.options;
          const canvas = this.canvas;
          const aspectRatio = options.maintainAspectRatio && this.aspectRatio;
          const newSize = this.platform.getMaximumSize(canvas, width, height, aspectRatio);
          const newRatio = options.devicePixelRatio || this.platform.getDevicePixelRatio();
          const mode = this.width ? "resize" : "attach";
          this.width = newSize.width;
          this.height = newSize.height;
          this._aspectRatio = this.aspectRatio;
          if (!retinaScale(this, newRatio, true)) {
            return;
          }
          this.notifyPlugins("resize", {
            size: newSize
          });
          callback(options.onResize, [
            this,
            newSize
          ], this);
          if (this.attached) {
            if (mode === "attach" || !this.chartArea) {
              this.update(mode);
            } else if (this._doResize(mode)) {
              this.render();
            }
          }
        }
        ensureScalesHaveIDs() {
          const options = this.options;
          const scalesOptions = options.scales || {};
          each(scalesOptions, (axisOptions, axisID) => {
            axisOptions.id = axisID;
          });
        }
        buildOrUpdateScales() {
          const options = this.options;
          const scaleOpts = options.scales;
          const scales2 = this.scales;
          const updated = Object.keys(scales2).reduce((obj, id) => {
            obj[id] = false;
            return obj;
          }, {});
          let items = [];
          if (scaleOpts) {
            items = items.concat(Object.keys(scaleOpts).map((id) => {
              const scaleOptions = scaleOpts[id];
              const axis = determineAxis(id, scaleOptions);
              const isRadial = axis === "r";
              const isHorizontal = axis === "x";
              return {
                options: scaleOptions,
                dposition: isRadial ? "chartArea" : isHorizontal ? "bottom" : "left",
                dtype: isRadial ? "radialLinear" : isHorizontal ? "category" : "linear"
              };
            }));
          }
          each(items, (item) => {
            const scaleOptions = item.options;
            const id = scaleOptions.id;
            const axis = determineAxis(id, scaleOptions);
            const scaleType = valueOrDefault(scaleOptions.type, item.dtype);
            if (scaleOptions.position === void 0 || positionIsHorizontal(scaleOptions.position, axis) !== positionIsHorizontal(item.dposition)) {
              scaleOptions.position = item.dposition;
            }
            updated[id] = true;
            let scale = null;
            if (id in scales2 && scales2[id].type === scaleType) {
              scale = scales2[id];
            } else {
              const scaleClass = registry.getScale(scaleType);
              scale = new scaleClass({
                id,
                type: scaleType,
                ctx: this.ctx,
                chart: this
              });
              scales2[scale.id] = scale;
            }
            scale.init(scaleOptions, options);
          });
          each(updated, (hasUpdated, id) => {
            if (!hasUpdated) {
              delete scales2[id];
            }
          });
          each(scales2, (scale) => {
            layouts.configure(this, scale, scale.options);
            layouts.addBox(this, scale);
          });
        }
        _updateMetasets() {
          const metasets = this._metasets;
          const numData = this.data.datasets.length;
          const numMeta = metasets.length;
          metasets.sort((a, b) => a.index - b.index);
          if (numMeta > numData) {
            for (let i2 = numData; i2 < numMeta; ++i2) {
              this._destroyDatasetMeta(i2);
            }
            metasets.splice(numData, numMeta - numData);
          }
          this._sortedMetasets = metasets.slice(0).sort(compare2Level("order", "index"));
        }
        _removeUnreferencedMetasets() {
          const { _metasets: metasets, data: { datasets } } = this;
          if (metasets.length > datasets.length) {
            delete this._stacks;
          }
          metasets.forEach((meta, index2) => {
            if (datasets.filter((x) => x === meta._dataset).length === 0) {
              this._destroyDatasetMeta(index2);
            }
          });
        }
        buildOrUpdateControllers() {
          const newControllers = [];
          const datasets = this.data.datasets;
          let i2, ilen;
          this._removeUnreferencedMetasets();
          for (i2 = 0, ilen = datasets.length; i2 < ilen; i2++) {
            const dataset = datasets[i2];
            let meta = this.getDatasetMeta(i2);
            const type = dataset.type || this.config.type;
            if (meta.type && meta.type !== type) {
              this._destroyDatasetMeta(i2);
              meta = this.getDatasetMeta(i2);
            }
            meta.type = type;
            meta.indexAxis = dataset.indexAxis || getIndexAxis(type, this.options);
            meta.order = dataset.order || 0;
            meta.index = i2;
            meta.label = "" + dataset.label;
            meta.visible = this.isDatasetVisible(i2);
            if (meta.controller) {
              meta.controller.updateIndex(i2);
              meta.controller.linkScales();
            } else {
              const ControllerClass = registry.getController(type);
              const { datasetElementType, dataElementType } = defaults.datasets[type];
              Object.assign(ControllerClass, {
                dataElementType: registry.getElement(dataElementType),
                datasetElementType: datasetElementType && registry.getElement(datasetElementType)
              });
              meta.controller = new ControllerClass(this, i2);
              newControllers.push(meta.controller);
            }
          }
          this._updateMetasets();
          return newControllers;
        }
        _resetElements() {
          each(this.data.datasets, (dataset, datasetIndex) => {
            this.getDatasetMeta(datasetIndex).controller.reset();
          }, this);
        }
        reset() {
          this._resetElements();
          this.notifyPlugins("reset");
        }
        update(mode) {
          const config = this.config;
          config.update();
          const options = this._options = config.createResolver(config.chartOptionScopes(), this.getContext());
          const animsDisabled = this._animationsDisabled = !options.animation;
          this._updateScales();
          this._checkEventBindings();
          this._updateHiddenIndices();
          this._plugins.invalidate();
          if (this.notifyPlugins("beforeUpdate", {
            mode,
            cancelable: true
          }) === false) {
            return;
          }
          const newControllers = this.buildOrUpdateControllers();
          this.notifyPlugins("beforeElementsUpdate");
          let minPadding = 0;
          for (let i2 = 0, ilen = this.data.datasets.length; i2 < ilen; i2++) {
            const { controller } = this.getDatasetMeta(i2);
            const reset = !animsDisabled && newControllers.indexOf(controller) === -1;
            controller.buildOrUpdateElements(reset);
            minPadding = Math.max(+controller.getMaxOverflow(), minPadding);
          }
          minPadding = this._minPadding = options.layout.autoPadding ? minPadding : 0;
          this._updateLayout(minPadding);
          if (!animsDisabled) {
            each(newControllers, (controller) => {
              controller.reset();
            });
          }
          this._updateDatasets(mode);
          this.notifyPlugins("afterUpdate", {
            mode
          });
          this._layers.sort(compare2Level("z", "_idx"));
          const { _active, _lastEvent } = this;
          if (_lastEvent) {
            this._eventHandler(_lastEvent, true);
          } else if (_active.length) {
            this._updateHoverStyles(_active, _active, true);
          }
          this.render();
        }
        _updateScales() {
          each(this.scales, (scale) => {
            layouts.removeBox(this, scale);
          });
          this.ensureScalesHaveIDs();
          this.buildOrUpdateScales();
        }
        _checkEventBindings() {
          const options = this.options;
          const existingEvents = new Set(Object.keys(this._listeners));
          const newEvents = new Set(options.events);
          if (!setsEqual(existingEvents, newEvents) || !!this._responsiveListeners !== options.responsive) {
            this.unbindEvents();
            this.bindEvents();
          }
        }
        _updateHiddenIndices() {
          const { _hiddenIndices } = this;
          const changes = this._getUniformDataChanges() || [];
          for (const { method, start, count } of changes) {
            const move = method === "_removeElements" ? -count : count;
            moveNumericKeys(_hiddenIndices, start, move);
          }
        }
        _getUniformDataChanges() {
          const _dataChanges = this._dataChanges;
          if (!_dataChanges || !_dataChanges.length) {
            return;
          }
          this._dataChanges = [];
          const datasetCount = this.data.datasets.length;
          const makeSet = (idx) => new Set(_dataChanges.filter((c) => c[0] === idx).map((c, i2) => i2 + "," + c.splice(1).join(",")));
          const changeSet = makeSet(0);
          for (let i2 = 1; i2 < datasetCount; i2++) {
            if (!setsEqual(changeSet, makeSet(i2))) {
              return;
            }
          }
          return Array.from(changeSet).map((c) => c.split(",")).map((a) => ({
            method: a[1],
            start: +a[2],
            count: +a[3]
          }));
        }
        _updateLayout(minPadding) {
          if (this.notifyPlugins("beforeLayout", {
            cancelable: true
          }) === false) {
            return;
          }
          layouts.update(this, this.width, this.height, minPadding);
          const area = this.chartArea;
          const noArea = area.width <= 0 || area.height <= 0;
          this._layers = [];
          each(this.boxes, (box) => {
            if (noArea && box.position === "chartArea") {
              return;
            }
            if (box.configure) {
              box.configure();
            }
            this._layers.push(...box._layers());
          }, this);
          this._layers.forEach((item, index2) => {
            item._idx = index2;
          });
          this.notifyPlugins("afterLayout");
        }
        _updateDatasets(mode) {
          if (this.notifyPlugins("beforeDatasetsUpdate", {
            mode,
            cancelable: true
          }) === false) {
            return;
          }
          for (let i2 = 0, ilen = this.data.datasets.length; i2 < ilen; ++i2) {
            this.getDatasetMeta(i2).controller.configure();
          }
          for (let i2 = 0, ilen = this.data.datasets.length; i2 < ilen; ++i2) {
            this._updateDataset(i2, isFunction(mode) ? mode({
              datasetIndex: i2
            }) : mode);
          }
          this.notifyPlugins("afterDatasetsUpdate", {
            mode
          });
        }
        _updateDataset(index2, mode) {
          const meta = this.getDatasetMeta(index2);
          const args = {
            meta,
            index: index2,
            mode,
            cancelable: true
          };
          if (this.notifyPlugins("beforeDatasetUpdate", args) === false) {
            return;
          }
          meta.controller._update(mode);
          args.cancelable = false;
          this.notifyPlugins("afterDatasetUpdate", args);
        }
        render() {
          if (this.notifyPlugins("beforeRender", {
            cancelable: true
          }) === false) {
            return;
          }
          if (animator.has(this)) {
            if (this.attached && !animator.running(this)) {
              animator.start(this);
            }
          } else {
            this.draw();
            onAnimationsComplete({
              chart: this
            });
          }
        }
        draw() {
          let i2;
          if (this._resizeBeforeDraw) {
            const { width, height } = this._resizeBeforeDraw;
            this._resizeBeforeDraw = null;
            this._resize(width, height);
          }
          this.clear();
          if (this.width <= 0 || this.height <= 0) {
            return;
          }
          if (this.notifyPlugins("beforeDraw", {
            cancelable: true
          }) === false) {
            return;
          }
          const layers = this._layers;
          for (i2 = 0; i2 < layers.length && layers[i2].z <= 0; ++i2) {
            layers[i2].draw(this.chartArea);
          }
          this._drawDatasets();
          for (; i2 < layers.length; ++i2) {
            layers[i2].draw(this.chartArea);
          }
          this.notifyPlugins("afterDraw");
        }
        _getSortedDatasetMetas(filterVisible) {
          const metasets = this._sortedMetasets;
          const result = [];
          let i2, ilen;
          for (i2 = 0, ilen = metasets.length; i2 < ilen; ++i2) {
            const meta = metasets[i2];
            if (!filterVisible || meta.visible) {
              result.push(meta);
            }
          }
          return result;
        }
        getSortedVisibleDatasetMetas() {
          return this._getSortedDatasetMetas(true);
        }
        _drawDatasets() {
          if (this.notifyPlugins("beforeDatasetsDraw", {
            cancelable: true
          }) === false) {
            return;
          }
          const metasets = this.getSortedVisibleDatasetMetas();
          for (let i2 = metasets.length - 1; i2 >= 0; --i2) {
            this._drawDataset(metasets[i2]);
          }
          this.notifyPlugins("afterDatasetsDraw");
        }
        _drawDataset(meta) {
          const ctx = this.ctx;
          const args = {
            meta,
            index: meta.index,
            cancelable: true
          };
          const clip = getDatasetClipArea(this, meta);
          if (this.notifyPlugins("beforeDatasetDraw", args) === false) {
            return;
          }
          if (clip) {
            clipArea(ctx, clip);
          }
          meta.controller.draw();
          if (clip) {
            unclipArea(ctx);
          }
          args.cancelable = false;
          this.notifyPlugins("afterDatasetDraw", args);
        }
        isPointInArea(point) {
          return _isPointInArea(point, this.chartArea, this._minPadding);
        }
        getElementsAtEventForMode(e, mode, options, useFinalPosition) {
          const method = Interaction.modes[mode];
          if (typeof method === "function") {
            return method(this, e, options, useFinalPosition);
          }
          return [];
        }
        getDatasetMeta(datasetIndex) {
          const dataset = this.data.datasets[datasetIndex];
          const metasets = this._metasets;
          let meta = metasets.filter((x) => x && x._dataset === dataset).pop();
          if (!meta) {
            meta = {
              type: null,
              data: [],
              dataset: null,
              controller: null,
              hidden: null,
              xAxisID: null,
              yAxisID: null,
              order: dataset && dataset.order || 0,
              index: datasetIndex,
              _dataset: dataset,
              _parsed: [],
              _sorted: false
            };
            metasets.push(meta);
          }
          return meta;
        }
        getContext() {
          return this.$context || (this.$context = createContext(null, {
            chart: this,
            type: "chart"
          }));
        }
        getVisibleDatasetCount() {
          return this.getSortedVisibleDatasetMetas().length;
        }
        isDatasetVisible(datasetIndex) {
          const dataset = this.data.datasets[datasetIndex];
          if (!dataset) {
            return false;
          }
          const meta = this.getDatasetMeta(datasetIndex);
          return typeof meta.hidden === "boolean" ? !meta.hidden : !dataset.hidden;
        }
        setDatasetVisibility(datasetIndex, visible) {
          const meta = this.getDatasetMeta(datasetIndex);
          meta.hidden = !visible;
        }
        toggleDataVisibility(index2) {
          this._hiddenIndices[index2] = !this._hiddenIndices[index2];
        }
        getDataVisibility(index2) {
          return !this._hiddenIndices[index2];
        }
        _updateVisibility(datasetIndex, dataIndex, visible) {
          const mode = visible ? "show" : "hide";
          const meta = this.getDatasetMeta(datasetIndex);
          const anims = meta.controller._resolveAnimations(void 0, mode);
          if (defined(dataIndex)) {
            meta.data[dataIndex].hidden = !visible;
            this.update();
          } else {
            this.setDatasetVisibility(datasetIndex, visible);
            anims.update(meta, {
              visible
            });
            this.update((ctx) => ctx.datasetIndex === datasetIndex ? mode : void 0);
          }
        }
        hide(datasetIndex, dataIndex) {
          this._updateVisibility(datasetIndex, dataIndex, false);
        }
        show(datasetIndex, dataIndex) {
          this._updateVisibility(datasetIndex, dataIndex, true);
        }
        _destroyDatasetMeta(datasetIndex) {
          const meta = this._metasets[datasetIndex];
          if (meta && meta.controller) {
            meta.controller._destroy();
          }
          delete this._metasets[datasetIndex];
        }
        _stop() {
          let i2, ilen;
          this.stop();
          animator.remove(this);
          for (i2 = 0, ilen = this.data.datasets.length; i2 < ilen; ++i2) {
            this._destroyDatasetMeta(i2);
          }
        }
        destroy() {
          this.notifyPlugins("beforeDestroy");
          const { canvas, ctx } = this;
          this._stop();
          this.config.clearCache();
          if (canvas) {
            this.unbindEvents();
            clearCanvas(canvas, ctx);
            this.platform.releaseContext(ctx);
            this.canvas = null;
            this.ctx = null;
          }
          delete instances[this.id];
          this.notifyPlugins("afterDestroy");
        }
        toBase64Image(...args) {
          return this.canvas.toDataURL(...args);
        }
        bindEvents() {
          this.bindUserEvents();
          if (this.options.responsive) {
            this.bindResponsiveEvents();
          } else {
            this.attached = true;
          }
        }
        bindUserEvents() {
          const listeners = this._listeners;
          const platform = this.platform;
          const _add = (type, listener2) => {
            platform.addEventListener(this, type, listener2);
            listeners[type] = listener2;
          };
          const listener = (e, x, y) => {
            e.offsetX = x;
            e.offsetY = y;
            this._eventHandler(e);
          };
          each(this.options.events, (type) => _add(type, listener));
        }
        bindResponsiveEvents() {
          if (!this._responsiveListeners) {
            this._responsiveListeners = {};
          }
          const listeners = this._responsiveListeners;
          const platform = this.platform;
          const _add = (type, listener2) => {
            platform.addEventListener(this, type, listener2);
            listeners[type] = listener2;
          };
          const _remove = (type, listener2) => {
            if (listeners[type]) {
              platform.removeEventListener(this, type, listener2);
              delete listeners[type];
            }
          };
          const listener = (width, height) => {
            if (this.canvas) {
              this.resize(width, height);
            }
          };
          let detached;
          const attached = () => {
            _remove("attach", attached);
            this.attached = true;
            this.resize();
            _add("resize", listener);
            _add("detach", detached);
          };
          detached = () => {
            this.attached = false;
            _remove("resize", listener);
            this._stop();
            this._resize(0, 0);
            _add("attach", attached);
          };
          if (platform.isAttached(this.canvas)) {
            attached();
          } else {
            detached();
          }
        }
        unbindEvents() {
          each(this._listeners, (listener, type) => {
            this.platform.removeEventListener(this, type, listener);
          });
          this._listeners = {};
          each(this._responsiveListeners, (listener, type) => {
            this.platform.removeEventListener(this, type, listener);
          });
          this._responsiveListeners = void 0;
        }
        updateHoverStyle(items, mode, enabled) {
          const prefix = enabled ? "set" : "remove";
          let meta, item, i2, ilen;
          if (mode === "dataset") {
            meta = this.getDatasetMeta(items[0].datasetIndex);
            meta.controller["_" + prefix + "DatasetHoverStyle"]();
          }
          for (i2 = 0, ilen = items.length; i2 < ilen; ++i2) {
            item = items[i2];
            const controller = item && this.getDatasetMeta(item.datasetIndex).controller;
            if (controller) {
              controller[prefix + "HoverStyle"](item.element, item.datasetIndex, item.index);
            }
          }
        }
        getActiveElements() {
          return this._active || [];
        }
        setActiveElements(activeElements) {
          const lastActive = this._active || [];
          const active = activeElements.map(({ datasetIndex, index: index2 }) => {
            const meta = this.getDatasetMeta(datasetIndex);
            if (!meta) {
              throw new Error("No dataset found at index " + datasetIndex);
            }
            return {
              datasetIndex,
              element: meta.data[index2],
              index: index2
            };
          }).filter(({ element }) => element);
          const changed = !_elementsEqual(active, lastActive);
          if (changed) {
            this._active = active;
            this._lastEvent = null;
            this._updateHoverStyles(active, lastActive);
          }
        }
        notifyPlugins(hook, args, filter) {
          return this._plugins.notify(this, hook, args, filter);
        }
        isPluginEnabled(pluginId) {
          return this._plugins._cache.filter((p) => p.plugin.id === pluginId).length === 1;
        }
        _updateHoverStyles(active, lastActive, replay) {
          const hoverOptions = this.options.hover;
          const diff = (a, b) => a.filter((x) => !b.some((y) => x.datasetIndex === y.datasetIndex && x.index === y.index));
          const deactivated = diff(lastActive, active);
          const activated = replay ? active : diff(active, lastActive);
          if (deactivated.length) {
            this.updateHoverStyle(deactivated, hoverOptions.mode, false);
          }
          if (activated.length && hoverOptions.mode) {
            this.updateHoverStyle(activated, hoverOptions.mode, true);
          }
        }
        _eventHandler(e, replay) {
          const args = {
            event: e,
            replay,
            cancelable: true,
            inChartArea: this.isPointInArea(e)
          };
          const eventFilter = (plugin) => (plugin.options.events || this.options.events).includes(e.native.type);
          if (this.notifyPlugins("beforeEvent", args, eventFilter) === false) {
            return;
          }
          const changed = this._handleEvent(e, replay, args.inChartArea);
          args.cancelable = false;
          this.notifyPlugins("afterEvent", args, eventFilter);
          if (changed || args.changed) {
            this.render();
          }
          return this;
        }
        _handleEvent(e, replay, inChartArea) {
          const { _active: lastActive = [], options } = this;
          const useFinalPosition = replay;
          const active = this._getActiveElements(e, lastActive, inChartArea, useFinalPosition);
          const isClick = _isClickEvent(e);
          const lastEvent = determineLastEvent(e, this._lastEvent, inChartArea, isClick);
          if (inChartArea) {
            this._lastEvent = null;
            callback(options.onHover, [
              e,
              active,
              this
            ], this);
            if (isClick) {
              callback(options.onClick, [
                e,
                active,
                this
              ], this);
            }
          }
          const changed = !_elementsEqual(active, lastActive);
          if (changed || replay) {
            this._active = active;
            this._updateHoverStyles(active, lastActive, replay);
          }
          this._lastEvent = lastEvent;
          return changed;
        }
        _getActiveElements(e, lastActive, inChartArea, useFinalPosition) {
          if (e.type === "mouseout") {
            return [];
          }
          if (!inChartArea) {
            return lastActive;
          }
          const hoverOptions = this.options.hover;
          return this.getElementsAtEventForMode(e, hoverOptions.mode, hoverOptions, useFinalPosition);
        }
      };
      ArcElement = class extends Element {
        static id = "arc";
        static defaults = {
          borderAlign: "center",
          borderColor: "#fff",
          borderDash: [],
          borderDashOffset: 0,
          borderJoinStyle: void 0,
          borderRadius: 0,
          borderWidth: 2,
          offset: 0,
          spacing: 0,
          spacingMode: "angular",
          angle: void 0,
          circular: true,
          selfJoin: false
        };
        static defaultRoutes = {
          backgroundColor: "backgroundColor"
        };
        static descriptors = {
          _scriptable: true,
          _indexable: (name) => name !== "borderDash"
        };
        circumference;
        endAngle;
        fullCircles;
        innerRadius;
        outerRadius;
        pixelMargin;
        startAngle;
        circular;
        constructor(cfg) {
          super();
          this.options = void 0;
          this.circumference = void 0;
          this.startAngle = void 0;
          this.endAngle = void 0;
          this.innerRadius = void 0;
          this.outerRadius = void 0;
          this.pixelMargin = 0;
          this.fullCircles = 0;
          this.circular = false;
          if (cfg) {
            Object.assign(this, cfg);
          }
        }
        inRange(chartX, chartY, useFinalPosition) {
          const point = this.getProps([
            "x",
            "y"
          ], useFinalPosition);
          const { angle, distance } = getAngleFromPoint(point, {
            x: chartX,
            y: chartY
          });
          const { startAngle, endAngle, innerRadius, outerRadius, circumference } = this.getProps([
            "startAngle",
            "endAngle",
            "innerRadius",
            "outerRadius",
            "circumference"
          ], useFinalPosition);
          const rAdjust = (this.options.spacing + this.options.borderWidth) / 2;
          const _circumference = valueOrDefault(circumference, endAngle - startAngle);
          const nonZeroBetween = _angleBetween(angle, startAngle, endAngle) && startAngle !== endAngle;
          const betweenAngles = _circumference >= TAU || nonZeroBetween;
          const withinRadius = _isBetween(distance, innerRadius + rAdjust, outerRadius + rAdjust);
          return betweenAngles && withinRadius;
        }
        getCenterPoint(useFinalPosition) {
          const { x, y, startAngle, endAngle, innerRadius, outerRadius } = this.getProps([
            "x",
            "y",
            "startAngle",
            "endAngle",
            "innerRadius",
            "outerRadius"
          ], useFinalPosition);
          const { offset, spacing } = this.options;
          const halfAngle = (startAngle + endAngle) / 2;
          const halfRadius = (innerRadius + outerRadius + spacing + offset) / 2;
          return {
            x: x + Math.cos(halfAngle) * halfRadius,
            y: y + Math.sin(halfAngle) * halfRadius
          };
        }
        tooltipPosition(useFinalPosition) {
          return this.getCenterPoint(useFinalPosition);
        }
        draw(ctx) {
          const { options, circumference } = this;
          const offset = (options.offset || 0) / 4;
          const spacing = (options.spacing || 0) / 2;
          const circular = options.circular;
          this.pixelMargin = options.borderAlign === "inner" ? 0.33 : 0;
          this.fullCircles = circumference > TAU ? Math.floor(circumference / TAU) : 0;
          if (circumference === 0 || this.innerRadius < 0 || this.outerRadius < 0) {
            return;
          }
          ctx.save();
          const halfAngle = (this.startAngle + this.endAngle) / 2;
          ctx.translate(Math.cos(halfAngle) * offset, Math.sin(halfAngle) * offset);
          const fix = 1 - Math.sin(Math.min(PI, circumference || 0));
          const radiusOffset = offset * fix;
          ctx.fillStyle = options.backgroundColor;
          ctx.strokeStyle = options.borderColor;
          drawArc(ctx, this, radiusOffset, spacing, circular);
          drawBorder(ctx, this, radiusOffset, spacing, circular);
          ctx.restore();
        }
      };
      usePath2D = typeof Path2D === "function";
      LineElement = class extends Element {
        static id = "line";
        static defaults = {
          borderCapStyle: "butt",
          borderDash: [],
          borderDashOffset: 0,
          borderJoinStyle: "miter",
          borderWidth: 3,
          capBezierPoints: true,
          cubicInterpolationMode: "default",
          fill: false,
          spanGaps: false,
          stepped: false,
          tension: 0
        };
        static defaultRoutes = {
          backgroundColor: "backgroundColor",
          borderColor: "borderColor"
        };
        static descriptors = {
          _scriptable: true,
          _indexable: (name) => name !== "borderDash" && name !== "fill"
        };
        constructor(cfg) {
          super();
          this.animated = true;
          this.options = void 0;
          this._chart = void 0;
          this._loop = void 0;
          this._fullLoop = void 0;
          this._path = void 0;
          this._points = void 0;
          this._segments = void 0;
          this._decimated = false;
          this._pointsUpdated = false;
          this._datasetIndex = void 0;
          if (cfg) {
            Object.assign(this, cfg);
          }
        }
        updateControlPoints(chartArea, indexAxis) {
          const options = this.options;
          if ((options.tension || options.cubicInterpolationMode === "monotone") && !options.stepped && !this._pointsUpdated) {
            const loop = options.spanGaps ? this._loop : this._fullLoop;
            _updateBezierControlPoints(this._points, options, chartArea, loop, indexAxis);
            this._pointsUpdated = true;
          }
        }
        set points(points) {
          this._points = points;
          delete this._segments;
          delete this._path;
          this._pointsUpdated = false;
        }
        get points() {
          return this._points;
        }
        get segments() {
          return this._segments || (this._segments = _computeSegments(this, this.options.segment));
        }
        first() {
          const segments = this.segments;
          const points = this.points;
          return segments.length && points[segments[0].start];
        }
        last() {
          const segments = this.segments;
          const points = this.points;
          const count = segments.length;
          return count && points[segments[count - 1].end];
        }
        interpolate(point, property) {
          const options = this.options;
          const value = point[property];
          const points = this.points;
          const segments = _boundSegments(this, {
            property,
            start: value,
            end: value
          });
          if (!segments.length) {
            return;
          }
          const result = [];
          const _interpolate = _getInterpolationMethod(options);
          let i2, ilen;
          for (i2 = 0, ilen = segments.length; i2 < ilen; ++i2) {
            const { start, end } = segments[i2];
            const p1 = points[start];
            const p2 = points[end];
            if (p1 === p2) {
              result.push(p1);
              continue;
            }
            const t = Math.abs((value - p1[property]) / (p2[property] - p1[property]));
            const interpolated = _interpolate(p1, p2, t, options.stepped);
            interpolated[property] = point[property];
            result.push(interpolated);
          }
          return result.length === 1 ? result[0] : result;
        }
        pathSegment(ctx, segment, params) {
          const segmentMethod = _getSegmentMethod(this);
          return segmentMethod(ctx, this, segment, params);
        }
        path(ctx, start, count) {
          const segments = this.segments;
          const segmentMethod = _getSegmentMethod(this);
          let loop = this._loop;
          start = start || 0;
          count = count || this.points.length - start;
          for (const segment of segments) {
            loop &= segmentMethod(ctx, this, segment, {
              start,
              end: start + count - 1
            });
          }
          return !!loop;
        }
        draw(ctx, chartArea, start, count) {
          const options = this.options || {};
          const points = this.points || [];
          if (points.length && options.borderWidth) {
            ctx.save();
            draw(ctx, this, start, count);
            ctx.restore();
          }
          if (this.animated) {
            this._pointsUpdated = false;
            this._path = void 0;
          }
        }
      };
      PointElement = class extends Element {
        static id = "point";
        parsed;
        skip;
        stop;
        /**
        * @type {any}
        */
        static defaults = {
          borderWidth: 1,
          hitRadius: 1,
          hoverBorderWidth: 1,
          hoverRadius: 4,
          pointStyle: "circle",
          radius: 3,
          rotation: 0
        };
        /**
        * @type {any}
        */
        static defaultRoutes = {
          backgroundColor: "backgroundColor",
          borderColor: "borderColor"
        };
        constructor(cfg) {
          super();
          this.options = void 0;
          this.parsed = void 0;
          this.skip = void 0;
          this.stop = void 0;
          if (cfg) {
            Object.assign(this, cfg);
          }
        }
        inRange(mouseX, mouseY, useFinalPosition) {
          const options = this.options;
          const { x, y } = this.getProps([
            "x",
            "y"
          ], useFinalPosition);
          return Math.pow(mouseX - x, 2) + Math.pow(mouseY - y, 2) < Math.pow(options.hitRadius + options.radius, 2);
        }
        inXRange(mouseX, useFinalPosition) {
          return inRange$1(this, mouseX, "x", useFinalPosition);
        }
        inYRange(mouseY, useFinalPosition) {
          return inRange$1(this, mouseY, "y", useFinalPosition);
        }
        getCenterPoint(useFinalPosition) {
          const { x, y } = this.getProps([
            "x",
            "y"
          ], useFinalPosition);
          return {
            x,
            y
          };
        }
        size(options) {
          options = options || this.options || {};
          let radius = options.radius || 0;
          radius = Math.max(radius, radius && options.hoverRadius || 0);
          const borderWidth = radius && options.borderWidth || 0;
          return (radius + borderWidth) * 2;
        }
        draw(ctx, area) {
          const options = this.options;
          if (this.skip || options.radius < 0.1 || !_isPointInArea(this, area, this.size(options) / 2)) {
            return;
          }
          ctx.strokeStyle = options.borderColor;
          ctx.lineWidth = options.borderWidth;
          ctx.fillStyle = options.backgroundColor;
          drawPoint(ctx, options, this.x, this.y);
        }
        getRange() {
          const options = this.options || {};
          return options.radius + options.hitRadius;
        }
      };
      BarElement = class extends Element {
        static id = "bar";
        static defaults = {
          borderSkipped: "start",
          borderWidth: 0,
          borderRadius: 0,
          inflateAmount: "auto",
          pointStyle: void 0
        };
        static defaultRoutes = {
          backgroundColor: "backgroundColor",
          borderColor: "borderColor"
        };
        constructor(cfg) {
          super();
          this.options = void 0;
          this.horizontal = void 0;
          this.base = void 0;
          this.width = void 0;
          this.height = void 0;
          this.inflateAmount = void 0;
          if (cfg) {
            Object.assign(this, cfg);
          }
        }
        draw(ctx) {
          const { inflateAmount, options: { borderColor, backgroundColor } } = this;
          const { inner, outer } = boundingRects(this);
          const addRectPath = hasRadius(outer.radius) ? addRoundedRectPath : addNormalRectPath;
          ctx.save();
          if (outer.w !== inner.w || outer.h !== inner.h) {
            ctx.beginPath();
            addRectPath(ctx, inflateRect(outer, inflateAmount, inner));
            ctx.clip();
            addRectPath(ctx, inflateRect(inner, -inflateAmount, outer));
            ctx.fillStyle = borderColor;
            ctx.fill("evenodd");
          }
          ctx.beginPath();
          addRectPath(ctx, inflateRect(inner, inflateAmount));
          ctx.fillStyle = backgroundColor;
          ctx.fill();
          ctx.restore();
        }
        inRange(mouseX, mouseY, useFinalPosition) {
          return inRange(this, mouseX, mouseY, useFinalPosition);
        }
        inXRange(mouseX, useFinalPosition) {
          return inRange(this, mouseX, null, useFinalPosition);
        }
        inYRange(mouseY, useFinalPosition) {
          return inRange(this, null, mouseY, useFinalPosition);
        }
        getCenterPoint(useFinalPosition) {
          const { x, y, base, horizontal } = this.getProps([
            "x",
            "y",
            "base",
            "horizontal"
          ], useFinalPosition);
          return {
            x: horizontal ? (x + base) / 2 : x,
            y: horizontal ? y : (y + base) / 2
          };
        }
        getRange(axis) {
          return axis === "x" ? this.width / 2 : this.height / 2;
        }
      };
      elements = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        ArcElement,
        BarElement,
        LineElement,
        PointElement
      });
      BORDER_COLORS = [
        "rgb(54, 162, 235)",
        "rgb(255, 99, 132)",
        "rgb(255, 159, 64)",
        "rgb(255, 205, 86)",
        "rgb(75, 192, 192)",
        "rgb(153, 102, 255)",
        "rgb(201, 203, 207)"
        // grey
      ];
      BACKGROUND_COLORS = /* @__PURE__ */ BORDER_COLORS.map((color2) => color2.replace("rgb(", "rgba(").replace(")", ", 0.5)"));
      plugin_colors = {
        id: "colors",
        defaults: {
          enabled: true,
          forceOverride: false
        },
        beforeLayout(chart, _args, options) {
          if (!options.enabled) {
            return;
          }
          const { data: { datasets }, options: chartOptions } = chart.config;
          const { elements: elements2 } = chartOptions;
          const containsColorDefenition = containsColorsDefinitions(datasets) || containsColorsDefinition(chartOptions) || elements2 && containsColorsDefinitions(elements2) || containsDefaultColorsDefenitions();
          if (!options.forceOverride && containsColorDefenition) {
            return;
          }
          const colorizer = getColorizer(chart);
          datasets.forEach(colorizer);
        }
      };
      plugin_decimation = {
        id: "decimation",
        defaults: {
          algorithm: "min-max",
          enabled: false
        },
        beforeElementsUpdate: (chart, args, options) => {
          if (!options.enabled) {
            cleanDecimatedData(chart);
            return;
          }
          const availableWidth = chart.width;
          chart.data.datasets.forEach((dataset, datasetIndex) => {
            const { _data, indexAxis } = dataset;
            const meta = chart.getDatasetMeta(datasetIndex);
            const data = _data || dataset.data;
            if (resolve([
              indexAxis,
              chart.options.indexAxis
            ]) === "y") {
              return;
            }
            if (!meta.controller.supportsDecimation) {
              return;
            }
            const xAxis = chart.scales[meta.xAxisID];
            if (xAxis.type !== "linear" && xAxis.type !== "time") {
              return;
            }
            if (chart.options.parsing) {
              return;
            }
            let { start, count } = getStartAndCountOfVisiblePointsSimplified(meta, data);
            const threshold = options.threshold || 4 * availableWidth;
            if (count <= threshold) {
              cleanDecimatedDataset(dataset);
              return;
            }
            if (isNullOrUndef(_data)) {
              dataset._data = data;
              delete dataset.data;
              Object.defineProperty(dataset, "data", {
                configurable: true,
                enumerable: true,
                get: function() {
                  return this._decimated;
                },
                set: function(d) {
                  this._data = d;
                }
              });
            }
            let decimated;
            switch (options.algorithm) {
              case "lttb":
                decimated = lttbDecimation(data, start, count, availableWidth, options);
                break;
              case "min-max":
                decimated = minMaxDecimation(data, start, count, availableWidth);
                break;
              default:
                throw new Error(`Unsupported decimation algorithm '${options.algorithm}'`);
            }
            dataset._decimated = decimated;
          });
        },
        destroy(chart) {
          cleanDecimatedData(chart);
        }
      };
      simpleArc = class {
        constructor(opts) {
          this.x = opts.x;
          this.y = opts.y;
          this.radius = opts.radius;
        }
        pathSegment(ctx, bounds, opts) {
          const { x, y, radius } = this;
          bounds = bounds || {
            start: 0,
            end: TAU
          };
          ctx.arc(x, y, radius, bounds.end, bounds.start, true);
          return !opts.bounds;
        }
        interpolate(point) {
          const { x, y, radius } = this;
          const angle = point.angle;
          return {
            x: x + Math.cos(angle) * radius,
            y: y + Math.sin(angle) * radius,
            angle
          };
        }
      };
      index = {
        id: "filler",
        afterDatasetsUpdate(chart, _args, options) {
          const count = (chart.data.datasets || []).length;
          const sources = [];
          let meta, i2, line, source;
          for (i2 = 0; i2 < count; ++i2) {
            meta = chart.getDatasetMeta(i2);
            line = meta.dataset;
            source = null;
            if (line && line.options && line instanceof LineElement) {
              source = {
                visible: chart.isDatasetVisible(i2),
                index: i2,
                fill: _decodeFill(line, i2, count),
                chart,
                axis: meta.controller.options.indexAxis,
                scale: meta.vScale,
                line
              };
            }
            meta.$filler = source;
            sources.push(source);
          }
          for (i2 = 0; i2 < count; ++i2) {
            source = sources[i2];
            if (!source || source.fill === false) {
              continue;
            }
            source.fill = _resolveTarget(sources, i2, options.propagate);
          }
        },
        beforeDraw(chart, _args, options) {
          const draw2 = options.drawTime === "beforeDraw";
          const metasets = chart.getSortedVisibleDatasetMetas();
          const area = chart.chartArea;
          for (let i2 = metasets.length - 1; i2 >= 0; --i2) {
            const source = metasets[i2].$filler;
            if (!source) {
              continue;
            }
            source.line.updateControlPoints(area, source.axis);
            if (draw2 && source.fill) {
              _drawfill(chart.ctx, source, area);
            }
          }
        },
        beforeDatasetsDraw(chart, _args, options) {
          if (options.drawTime !== "beforeDatasetsDraw") {
            return;
          }
          const metasets = chart.getSortedVisibleDatasetMetas();
          for (let i2 = metasets.length - 1; i2 >= 0; --i2) {
            const source = metasets[i2].$filler;
            if (_shouldApplyFill(source)) {
              _drawfill(chart.ctx, source, chart.chartArea);
            }
          }
        },
        beforeDatasetDraw(chart, args, options) {
          const source = args.meta.$filler;
          if (!_shouldApplyFill(source) || options.drawTime !== "beforeDatasetDraw") {
            return;
          }
          _drawfill(chart.ctx, source, chart.chartArea);
        },
        defaults: {
          propagate: true,
          drawTime: "beforeDatasetDraw"
        }
      };
      getBoxSize = (labelOpts, fontSize) => {
        let { boxHeight = fontSize, boxWidth = fontSize } = labelOpts;
        if (labelOpts.usePointStyle) {
          boxHeight = Math.min(boxHeight, fontSize);
          boxWidth = labelOpts.pointStyleWidth || Math.min(boxWidth, fontSize);
        }
        return {
          boxWidth,
          boxHeight,
          itemHeight: Math.max(fontSize, boxHeight)
        };
      };
      itemsEqual = (a, b) => a !== null && b !== null && a.datasetIndex === b.datasetIndex && a.index === b.index;
      Legend = class extends Element {
        constructor(config) {
          super();
          this._added = false;
          this.legendHitBoxes = [];
          this._hoveredItem = null;
          this.doughnutMode = false;
          this.chart = config.chart;
          this.options = config.options;
          this.ctx = config.ctx;
          this.legendItems = void 0;
          this.columnSizes = void 0;
          this.lineWidths = void 0;
          this.maxHeight = void 0;
          this.maxWidth = void 0;
          this.top = void 0;
          this.bottom = void 0;
          this.left = void 0;
          this.right = void 0;
          this.height = void 0;
          this.width = void 0;
          this._margins = void 0;
          this.position = void 0;
          this.weight = void 0;
          this.fullSize = void 0;
        }
        update(maxWidth, maxHeight, margins) {
          this.maxWidth = maxWidth;
          this.maxHeight = maxHeight;
          this._margins = margins;
          this.setDimensions();
          this.buildLabels();
          this.fit();
        }
        setDimensions() {
          if (this.isHorizontal()) {
            this.width = this.maxWidth;
            this.left = this._margins.left;
            this.right = this.width;
          } else {
            this.height = this.maxHeight;
            this.top = this._margins.top;
            this.bottom = this.height;
          }
        }
        buildLabels() {
          const labelOpts = this.options.labels || {};
          let legendItems = callback(labelOpts.generateLabels, [
            this.chart
          ], this) || [];
          if (labelOpts.filter) {
            legendItems = legendItems.filter((item) => labelOpts.filter(item, this.chart.data));
          }
          if (labelOpts.sort) {
            legendItems = legendItems.sort((a, b) => labelOpts.sort(a, b, this.chart.data));
          }
          if (this.options.reverse) {
            legendItems.reverse();
          }
          this.legendItems = legendItems;
        }
        fit() {
          const { options, ctx } = this;
          if (!options.display) {
            this.width = this.height = 0;
            return;
          }
          const labelOpts = options.labels;
          const labelFont = toFont(labelOpts.font);
          const fontSize = labelFont.size;
          const titleHeight = this._computeTitleHeight();
          const { boxWidth, itemHeight } = getBoxSize(labelOpts, fontSize);
          let width, height;
          ctx.font = labelFont.string;
          if (this.isHorizontal()) {
            width = this.maxWidth;
            height = this._fitRows(titleHeight, fontSize, boxWidth, itemHeight) + 10;
          } else {
            height = this.maxHeight;
            width = this._fitCols(titleHeight, labelFont, boxWidth, itemHeight) + 10;
          }
          this.width = Math.min(width, options.maxWidth || this.maxWidth);
          this.height = Math.min(height, options.maxHeight || this.maxHeight);
        }
        _fitRows(titleHeight, fontSize, boxWidth, itemHeight) {
          const { ctx, maxWidth, options: { labels: { padding } } } = this;
          const hitboxes = this.legendHitBoxes = [];
          const lineWidths = this.lineWidths = [
            0
          ];
          const lineHeight = itemHeight + padding;
          let totalHeight = titleHeight;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          let row = -1;
          let top = -lineHeight;
          this.legendItems.forEach((legendItem, i2) => {
            const itemWidth = boxWidth + fontSize / 2 + ctx.measureText(legendItem.text).width;
            if (i2 === 0 || lineWidths[lineWidths.length - 1] + itemWidth + 2 * padding > maxWidth) {
              totalHeight += lineHeight;
              lineWidths[lineWidths.length - (i2 > 0 ? 0 : 1)] = 0;
              top += lineHeight;
              row++;
            }
            hitboxes[i2] = {
              left: 0,
              top,
              row,
              width: itemWidth,
              height: itemHeight
            };
            lineWidths[lineWidths.length - 1] += itemWidth + padding;
          });
          return totalHeight;
        }
        _fitCols(titleHeight, labelFont, boxWidth, _itemHeight) {
          const { ctx, maxHeight, options: { labels: { padding } } } = this;
          const hitboxes = this.legendHitBoxes = [];
          const columnSizes = this.columnSizes = [];
          const heightLimit = maxHeight - titleHeight;
          let totalWidth = padding;
          let currentColWidth = 0;
          let currentColHeight = 0;
          let left = 0;
          let col = 0;
          this.legendItems.forEach((legendItem, i2) => {
            const { itemWidth, itemHeight } = calculateItemSize(boxWidth, labelFont, ctx, legendItem, _itemHeight);
            if (i2 > 0 && currentColHeight + itemHeight + 2 * padding > heightLimit) {
              totalWidth += currentColWidth + padding;
              columnSizes.push({
                width: currentColWidth,
                height: currentColHeight
              });
              left += currentColWidth + padding;
              col++;
              currentColWidth = currentColHeight = 0;
            }
            hitboxes[i2] = {
              left,
              top: currentColHeight,
              col,
              width: itemWidth,
              height: itemHeight
            };
            currentColWidth = Math.max(currentColWidth, itemWidth);
            currentColHeight += itemHeight + padding;
          });
          totalWidth += currentColWidth;
          columnSizes.push({
            width: currentColWidth,
            height: currentColHeight
          });
          return totalWidth;
        }
        adjustHitBoxes() {
          if (!this.options.display) {
            return;
          }
          const titleHeight = this._computeTitleHeight();
          const { legendHitBoxes: hitboxes, options: { align, labels: { padding }, rtl } } = this;
          const rtlHelper = getRtlAdapter(rtl, this.left, this.width);
          if (this.isHorizontal()) {
            let row = 0;
            let left = _alignStartEnd(align, this.left + padding, this.right - this.lineWidths[row]);
            for (const hitbox of hitboxes) {
              if (row !== hitbox.row) {
                row = hitbox.row;
                left = _alignStartEnd(align, this.left + padding, this.right - this.lineWidths[row]);
              }
              hitbox.top += this.top + titleHeight + padding;
              hitbox.left = rtlHelper.leftForLtr(rtlHelper.x(left), hitbox.width);
              left += hitbox.width + padding;
            }
          } else {
            let col = 0;
            let top = _alignStartEnd(align, this.top + titleHeight + padding, this.bottom - this.columnSizes[col].height);
            for (const hitbox of hitboxes) {
              if (hitbox.col !== col) {
                col = hitbox.col;
                top = _alignStartEnd(align, this.top + titleHeight + padding, this.bottom - this.columnSizes[col].height);
              }
              hitbox.top = top;
              hitbox.left += this.left + padding;
              hitbox.left = rtlHelper.leftForLtr(rtlHelper.x(hitbox.left), hitbox.width);
              top += hitbox.height + padding;
            }
          }
        }
        isHorizontal() {
          return this.options.position === "top" || this.options.position === "bottom";
        }
        draw() {
          if (this.options.display) {
            const ctx = this.ctx;
            clipArea(ctx, this);
            this._draw();
            unclipArea(ctx);
          }
        }
        _draw() {
          const { options: opts, columnSizes, lineWidths, ctx } = this;
          const { align, labels: labelOpts } = opts;
          const defaultColor = defaults.color;
          const rtlHelper = getRtlAdapter(opts.rtl, this.left, this.width);
          const labelFont = toFont(labelOpts.font);
          const { padding } = labelOpts;
          const fontSize = labelFont.size;
          const halfFontSize = fontSize / 2;
          let cursor;
          this.drawTitle();
          ctx.textAlign = rtlHelper.textAlign("left");
          ctx.textBaseline = "middle";
          ctx.lineWidth = 0.5;
          ctx.font = labelFont.string;
          const { boxWidth, boxHeight, itemHeight } = getBoxSize(labelOpts, fontSize);
          const drawLegendBox = function(x, y, legendItem) {
            if (isNaN(boxWidth) || boxWidth <= 0 || isNaN(boxHeight) || boxHeight < 0) {
              return;
            }
            ctx.save();
            const lineWidth = valueOrDefault(legendItem.lineWidth, 1);
            ctx.fillStyle = valueOrDefault(legendItem.fillStyle, defaultColor);
            ctx.lineCap = valueOrDefault(legendItem.lineCap, "butt");
            ctx.lineDashOffset = valueOrDefault(legendItem.lineDashOffset, 0);
            ctx.lineJoin = valueOrDefault(legendItem.lineJoin, "miter");
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = valueOrDefault(legendItem.strokeStyle, defaultColor);
            ctx.setLineDash(valueOrDefault(legendItem.lineDash, []));
            if (labelOpts.usePointStyle) {
              const drawOptions = {
                radius: boxHeight * Math.SQRT2 / 2,
                pointStyle: legendItem.pointStyle,
                rotation: legendItem.rotation,
                borderWidth: lineWidth
              };
              const centerX = rtlHelper.xPlus(x, boxWidth / 2);
              const centerY = y + halfFontSize;
              drawPointLegend(ctx, drawOptions, centerX, centerY, labelOpts.pointStyleWidth && boxWidth);
            } else {
              const yBoxTop = y + Math.max((fontSize - boxHeight) / 2, 0);
              const xBoxLeft = rtlHelper.leftForLtr(x, boxWidth);
              const borderRadius = toTRBLCorners(legendItem.borderRadius);
              ctx.beginPath();
              if (Object.values(borderRadius).some((v) => v !== 0)) {
                addRoundedRectPath(ctx, {
                  x: xBoxLeft,
                  y: yBoxTop,
                  w: boxWidth,
                  h: boxHeight,
                  radius: borderRadius
                });
              } else {
                ctx.rect(xBoxLeft, yBoxTop, boxWidth, boxHeight);
              }
              ctx.fill();
              if (lineWidth !== 0) {
                ctx.stroke();
              }
            }
            ctx.restore();
          };
          const fillText = function(x, y, legendItem) {
            renderText(ctx, legendItem.text, x, y + itemHeight / 2, labelFont, {
              strikethrough: legendItem.hidden,
              textAlign: rtlHelper.textAlign(legendItem.textAlign)
            });
          };
          const isHorizontal = this.isHorizontal();
          const titleHeight = this._computeTitleHeight();
          if (isHorizontal) {
            cursor = {
              x: _alignStartEnd(align, this.left + padding, this.right - lineWidths[0]),
              y: this.top + padding + titleHeight,
              line: 0
            };
          } else {
            cursor = {
              x: this.left + padding,
              y: _alignStartEnd(align, this.top + titleHeight + padding, this.bottom - columnSizes[0].height),
              line: 0
            };
          }
          overrideTextDirection(this.ctx, opts.textDirection);
          const lineHeight = itemHeight + padding;
          this.legendItems.forEach((legendItem, i2) => {
            ctx.strokeStyle = legendItem.fontColor;
            ctx.fillStyle = legendItem.fontColor;
            const textWidth = ctx.measureText(legendItem.text).width;
            const textAlign = rtlHelper.textAlign(legendItem.textAlign || (legendItem.textAlign = labelOpts.textAlign));
            const width = boxWidth + halfFontSize + textWidth;
            let x = cursor.x;
            let y = cursor.y;
            rtlHelper.setWidth(this.width);
            if (isHorizontal) {
              if (i2 > 0 && x + width + padding > this.right) {
                y = cursor.y += lineHeight;
                cursor.line++;
                x = cursor.x = _alignStartEnd(align, this.left + padding, this.right - lineWidths[cursor.line]);
              }
            } else if (i2 > 0 && y + lineHeight > this.bottom) {
              x = cursor.x = x + columnSizes[cursor.line].width + padding;
              cursor.line++;
              y = cursor.y = _alignStartEnd(align, this.top + titleHeight + padding, this.bottom - columnSizes[cursor.line].height);
            }
            const realX = rtlHelper.x(x);
            drawLegendBox(realX, y, legendItem);
            x = _textX(textAlign, x + boxWidth + halfFontSize, isHorizontal ? x + width : this.right, opts.rtl);
            fillText(rtlHelper.x(x), y, legendItem);
            if (isHorizontal) {
              cursor.x += width + padding;
            } else if (typeof legendItem.text !== "string") {
              const fontLineHeight = labelFont.lineHeight;
              cursor.y += calculateLegendItemHeight(legendItem, fontLineHeight) + padding;
            } else {
              cursor.y += lineHeight;
            }
          });
          restoreTextDirection(this.ctx, opts.textDirection);
        }
        drawTitle() {
          const opts = this.options;
          const titleOpts = opts.title;
          const titleFont = toFont(titleOpts.font);
          const titlePadding = toPadding(titleOpts.padding);
          if (!titleOpts.display) {
            return;
          }
          const rtlHelper = getRtlAdapter(opts.rtl, this.left, this.width);
          const ctx = this.ctx;
          const position = titleOpts.position;
          const halfFontSize = titleFont.size / 2;
          const topPaddingPlusHalfFontSize = titlePadding.top + halfFontSize;
          let y;
          let left = this.left;
          let maxWidth = this.width;
          if (this.isHorizontal()) {
            maxWidth = Math.max(...this.lineWidths);
            y = this.top + topPaddingPlusHalfFontSize;
            left = _alignStartEnd(opts.align, left, this.right - maxWidth);
          } else {
            const maxHeight = this.columnSizes.reduce((acc, size) => Math.max(acc, size.height), 0);
            y = topPaddingPlusHalfFontSize + _alignStartEnd(opts.align, this.top, this.bottom - maxHeight - opts.labels.padding - this._computeTitleHeight());
          }
          const x = _alignStartEnd(position, left, left + maxWidth);
          ctx.textAlign = rtlHelper.textAlign(_toLeftRightCenter(position));
          ctx.textBaseline = "middle";
          ctx.strokeStyle = titleOpts.color;
          ctx.fillStyle = titleOpts.color;
          ctx.font = titleFont.string;
          renderText(ctx, titleOpts.text, x, y, titleFont);
        }
        _computeTitleHeight() {
          const titleOpts = this.options.title;
          const titleFont = toFont(titleOpts.font);
          const titlePadding = toPadding(titleOpts.padding);
          return titleOpts.display ? titleFont.lineHeight + titlePadding.height : 0;
        }
        _getLegendItemAt(x, y) {
          let i2, hitBox, lh;
          if (_isBetween(x, this.left, this.right) && _isBetween(y, this.top, this.bottom)) {
            lh = this.legendHitBoxes;
            for (i2 = 0; i2 < lh.length; ++i2) {
              hitBox = lh[i2];
              if (_isBetween(x, hitBox.left, hitBox.left + hitBox.width) && _isBetween(y, hitBox.top, hitBox.top + hitBox.height)) {
                return this.legendItems[i2];
              }
            }
          }
          return null;
        }
        handleEvent(e) {
          const opts = this.options;
          if (!isListened(e.type, opts)) {
            return;
          }
          const hoveredItem = e.type === "mouseout" ? null : this._getLegendItemAt(e.x, e.y);
          if (e.type === "mousemove" || e.type === "mouseout") {
            const previous = this._hoveredItem;
            const sameItem = itemsEqual(previous, hoveredItem);
            if (previous && !sameItem) {
              callback(opts.onLeave, [
                e,
                previous,
                this
              ], this);
            }
            this._hoveredItem = hoveredItem;
            if (hoveredItem && !sameItem) {
              callback(opts.onHover, [
                e,
                hoveredItem,
                this
              ], this);
            }
          } else if (hoveredItem) {
            callback(opts.onClick, [
              e,
              hoveredItem,
              this
            ], this);
          }
        }
      };
      plugin_legend = {
        id: "legend",
        _element: Legend,
        start(chart, _args, options) {
          const legend = chart.legend = new Legend({
            ctx: chart.ctx,
            options,
            chart
          });
          layouts.configure(chart, legend, options);
          layouts.addBox(chart, legend);
        },
        stop(chart) {
          layouts.removeBox(chart, chart.legend);
          delete chart.legend;
        },
        beforeUpdate(chart, _args, options) {
          const legend = chart.legend;
          layouts.configure(chart, legend, options);
          legend.options = options;
        },
        afterUpdate(chart) {
          const legend = chart.legend;
          legend.buildLabels();
          legend.adjustHitBoxes();
        },
        afterEvent(chart, args) {
          if (!args.replay) {
            chart.legend.handleEvent(args.event);
          }
        },
        defaults: {
          display: true,
          position: "top",
          align: "center",
          fullSize: true,
          reverse: false,
          weight: 1e3,
          onClick(e, legendItem, legend) {
            const index2 = legendItem.datasetIndex;
            const ci = legend.chart;
            if (ci.isDatasetVisible(index2)) {
              ci.hide(index2);
              legendItem.hidden = true;
            } else {
              ci.show(index2);
              legendItem.hidden = false;
            }
          },
          onHover: null,
          onLeave: null,
          labels: {
            color: (ctx) => ctx.chart.options.color,
            boxWidth: 40,
            padding: 10,
            generateLabels(chart) {
              const datasets = chart.data.datasets;
              const { labels: { usePointStyle, pointStyle, textAlign, color: color2, useBorderRadius, borderRadius } } = chart.legend.options;
              return chart._getSortedDatasetMetas().map((meta) => {
                const style = meta.controller.getStyle(usePointStyle ? 0 : void 0);
                const borderWidth = toPadding(style.borderWidth);
                const itemPointStyle = pointStyle || style.pointStyle;
                const dashStyle = usePointStyle && itemPointStyle === "line" ? meta.controller.getStyle(void 0) : style;
                return {
                  text: datasets[meta.index].label,
                  fillStyle: style.backgroundColor,
                  fontColor: color2,
                  hidden: !meta.visible,
                  lineCap: style.borderCapStyle,
                  lineDash: dashStyle.borderDash,
                  lineDashOffset: dashStyle.borderDashOffset,
                  lineJoin: style.borderJoinStyle,
                  lineWidth: (borderWidth.width + borderWidth.height) / 4,
                  strokeStyle: style.borderColor,
                  pointStyle: itemPointStyle,
                  rotation: style.rotation,
                  textAlign: textAlign || style.textAlign,
                  borderRadius: useBorderRadius && (borderRadius || style.borderRadius),
                  datasetIndex: meta.index
                };
              }, this);
            }
          },
          title: {
            color: (ctx) => ctx.chart.options.color,
            display: false,
            position: "center",
            text: ""
          }
        },
        descriptors: {
          _scriptable: (name) => !name.startsWith("on"),
          labels: {
            _scriptable: (name) => ![
              "generateLabels",
              "filter",
              "sort"
            ].includes(name)
          }
        }
      };
      Title = class extends Element {
        constructor(config) {
          super();
          this.chart = config.chart;
          this.options = config.options;
          this.ctx = config.ctx;
          this._padding = void 0;
          this.top = void 0;
          this.bottom = void 0;
          this.left = void 0;
          this.right = void 0;
          this.width = void 0;
          this.height = void 0;
          this.position = void 0;
          this.weight = void 0;
          this.fullSize = void 0;
        }
        update(maxWidth, maxHeight) {
          const opts = this.options;
          this.left = 0;
          this.top = 0;
          if (!opts.display) {
            this.width = this.height = this.right = this.bottom = 0;
            return;
          }
          this.width = this.right = maxWidth;
          this.height = this.bottom = maxHeight;
          const lineCount = isArray(opts.text) ? opts.text.length : 1;
          this._padding = toPadding(opts.padding);
          const textSize = lineCount * toFont(opts.font).lineHeight + this._padding.height;
          if (this.isHorizontal()) {
            this.height = textSize;
          } else {
            this.width = textSize;
          }
        }
        isHorizontal() {
          const pos = this.options.position;
          return pos === "top" || pos === "bottom";
        }
        _drawArgs(offset) {
          const { top, left, bottom, right, options } = this;
          const align = options.align;
          let rotation = 0;
          let maxWidth, titleX, titleY;
          if (this.isHorizontal()) {
            titleX = _alignStartEnd(align, left, right);
            titleY = top + offset;
            maxWidth = right - left;
          } else {
            if (options.position === "left") {
              titleX = left + offset;
              titleY = _alignStartEnd(align, bottom, top);
              rotation = PI * -0.5;
            } else {
              titleX = right - offset;
              titleY = _alignStartEnd(align, top, bottom);
              rotation = PI * 0.5;
            }
            maxWidth = bottom - top;
          }
          return {
            titleX,
            titleY,
            maxWidth,
            rotation
          };
        }
        draw() {
          const ctx = this.ctx;
          const opts = this.options;
          if (!opts.display) {
            return;
          }
          const fontOpts = toFont(opts.font);
          const lineHeight = fontOpts.lineHeight;
          const offset = lineHeight / 2 + this._padding.top;
          const { titleX, titleY, maxWidth, rotation } = this._drawArgs(offset);
          renderText(ctx, opts.text, 0, 0, fontOpts, {
            color: opts.color,
            maxWidth,
            rotation,
            textAlign: _toLeftRightCenter(opts.align),
            textBaseline: "middle",
            translation: [
              titleX,
              titleY
            ]
          });
        }
      };
      plugin_title = {
        id: "title",
        _element: Title,
        start(chart, _args, options) {
          createTitle(chart, options);
        },
        stop(chart) {
          const titleBlock = chart.titleBlock;
          layouts.removeBox(chart, titleBlock);
          delete chart.titleBlock;
        },
        beforeUpdate(chart, _args, options) {
          const title = chart.titleBlock;
          layouts.configure(chart, title, options);
          title.options = options;
        },
        defaults: {
          align: "center",
          display: false,
          font: {
            weight: "bold"
          },
          fullSize: true,
          padding: 10,
          position: "top",
          text: "",
          weight: 2e3
        },
        defaultRoutes: {
          color: "color"
        },
        descriptors: {
          _scriptable: true,
          _indexable: false
        }
      };
      map3 = /* @__PURE__ */ new WeakMap();
      plugin_subtitle = {
        id: "subtitle",
        start(chart, _args, options) {
          const title = new Title({
            ctx: chart.ctx,
            options,
            chart
          });
          layouts.configure(chart, title, options);
          layouts.addBox(chart, title);
          map3.set(chart, title);
        },
        stop(chart) {
          layouts.removeBox(chart, map3.get(chart));
          map3.delete(chart);
        },
        beforeUpdate(chart, _args, options) {
          const title = map3.get(chart);
          layouts.configure(chart, title, options);
          title.options = options;
        },
        defaults: {
          align: "center",
          display: false,
          font: {
            weight: "normal"
          },
          fullSize: true,
          padding: 0,
          position: "top",
          text: "",
          weight: 1500
        },
        defaultRoutes: {
          color: "color"
        },
        descriptors: {
          _scriptable: true,
          _indexable: false
        }
      };
      positioners = {
        average(items) {
          if (!items.length) {
            return false;
          }
          let i2, len;
          let xSet = /* @__PURE__ */ new Set();
          let y = 0;
          let count = 0;
          for (i2 = 0, len = items.length; i2 < len; ++i2) {
            const el = items[i2].element;
            if (el && el.hasValue()) {
              const pos = el.tooltipPosition();
              xSet.add(pos.x);
              y += pos.y;
              ++count;
            }
          }
          if (count === 0 || xSet.size === 0) {
            return false;
          }
          const xAverage = [
            ...xSet
          ].reduce((a, b) => a + b) / xSet.size;
          return {
            x: xAverage,
            y: y / count
          };
        },
        nearest(items, eventPosition) {
          if (!items.length) {
            return false;
          }
          let x = eventPosition.x;
          let y = eventPosition.y;
          let minDistance = Number.POSITIVE_INFINITY;
          let i2, len, nearestElement;
          for (i2 = 0, len = items.length; i2 < len; ++i2) {
            const el = items[i2].element;
            if (el && el.hasValue()) {
              const center = el.getCenterPoint();
              const d = distanceBetweenPoints(eventPosition, center);
              if (d < minDistance) {
                minDistance = d;
                nearestElement = el;
              }
            }
          }
          if (nearestElement) {
            const tp = nearestElement.tooltipPosition();
            x = tp.x;
            y = tp.y;
          }
          return {
            x,
            y
          };
        }
      };
      defaultCallbacks = {
        beforeTitle: noop,
        title(tooltipItems) {
          if (tooltipItems.length > 0) {
            const item = tooltipItems[0];
            const labels = item.chart.data.labels;
            const labelCount = labels ? labels.length : 0;
            if (this && this.options && this.options.mode === "dataset") {
              return item.dataset.label || "";
            } else if (item.label) {
              return item.label;
            } else if (labelCount > 0 && item.dataIndex < labelCount) {
              return labels[item.dataIndex];
            }
          }
          return "";
        },
        afterTitle: noop,
        beforeBody: noop,
        beforeLabel: noop,
        label(tooltipItem) {
          if (this && this.options && this.options.mode === "dataset") {
            return tooltipItem.label + ": " + tooltipItem.formattedValue || tooltipItem.formattedValue;
          }
          let label = tooltipItem.dataset.label || "";
          if (label) {
            label += ": ";
          }
          const value = tooltipItem.formattedValue;
          if (!isNullOrUndef(value)) {
            label += value;
          }
          return label;
        },
        labelColor(tooltipItem) {
          const meta = tooltipItem.chart.getDatasetMeta(tooltipItem.datasetIndex);
          const options = meta.controller.getStyle(tooltipItem.dataIndex);
          return {
            borderColor: options.borderColor,
            backgroundColor: options.backgroundColor,
            borderWidth: options.borderWidth,
            borderDash: options.borderDash,
            borderDashOffset: options.borderDashOffset,
            borderRadius: 0
          };
        },
        labelTextColor() {
          return this.options.bodyColor;
        },
        labelPointStyle(tooltipItem) {
          const meta = tooltipItem.chart.getDatasetMeta(tooltipItem.datasetIndex);
          const options = meta.controller.getStyle(tooltipItem.dataIndex);
          return {
            pointStyle: options.pointStyle,
            rotation: options.rotation
          };
        },
        afterLabel: noop,
        afterBody: noop,
        beforeFooter: noop,
        footer: noop,
        afterFooter: noop
      };
      Tooltip = class extends Element {
        static positioners = positioners;
        constructor(config) {
          super();
          this.opacity = 0;
          this._active = [];
          this._eventPosition = void 0;
          this._size = void 0;
          this._cachedAnimations = void 0;
          this._tooltipItems = [];
          this.$animations = void 0;
          this.$context = void 0;
          this.chart = config.chart;
          this.options = config.options;
          this.dataPoints = void 0;
          this.title = void 0;
          this.beforeBody = void 0;
          this.body = void 0;
          this.afterBody = void 0;
          this.footer = void 0;
          this.xAlign = void 0;
          this.yAlign = void 0;
          this.x = void 0;
          this.y = void 0;
          this.height = void 0;
          this.width = void 0;
          this.caretX = void 0;
          this.caretY = void 0;
          this.labelColors = void 0;
          this.labelPointStyles = void 0;
          this.labelTextColors = void 0;
        }
        initialize(options) {
          this.options = options;
          this._cachedAnimations = void 0;
          this.$context = void 0;
        }
        _resolveAnimations() {
          const cached = this._cachedAnimations;
          if (cached) {
            return cached;
          }
          const chart = this.chart;
          const options = this.options.setContext(this.getContext());
          const opts = options.enabled && chart.options.animation && options.animations;
          const animations = new Animations(this.chart, opts);
          if (opts._cacheable) {
            this._cachedAnimations = Object.freeze(animations);
          }
          return animations;
        }
        getContext() {
          return this.$context || (this.$context = createTooltipContext(this.chart.getContext(), this, this._tooltipItems));
        }
        getTitle(context, options) {
          const { callbacks } = options;
          const beforeTitle = invokeCallbackWithFallback(callbacks, "beforeTitle", this, context);
          const title = invokeCallbackWithFallback(callbacks, "title", this, context);
          const afterTitle = invokeCallbackWithFallback(callbacks, "afterTitle", this, context);
          let lines = [];
          lines = pushOrConcat(lines, splitNewlines(beforeTitle));
          lines = pushOrConcat(lines, splitNewlines(title));
          lines = pushOrConcat(lines, splitNewlines(afterTitle));
          return lines;
        }
        getBeforeBody(tooltipItems, options) {
          return getBeforeAfterBodyLines(invokeCallbackWithFallback(options.callbacks, "beforeBody", this, tooltipItems));
        }
        getBody(tooltipItems, options) {
          const { callbacks } = options;
          const bodyItems = [];
          each(tooltipItems, (context) => {
            const bodyItem = {
              before: [],
              lines: [],
              after: []
            };
            const scoped = overrideCallbacks(callbacks, context);
            pushOrConcat(bodyItem.before, splitNewlines(invokeCallbackWithFallback(scoped, "beforeLabel", this, context)));
            pushOrConcat(bodyItem.lines, invokeCallbackWithFallback(scoped, "label", this, context));
            pushOrConcat(bodyItem.after, splitNewlines(invokeCallbackWithFallback(scoped, "afterLabel", this, context)));
            bodyItems.push(bodyItem);
          });
          return bodyItems;
        }
        getAfterBody(tooltipItems, options) {
          return getBeforeAfterBodyLines(invokeCallbackWithFallback(options.callbacks, "afterBody", this, tooltipItems));
        }
        getFooter(tooltipItems, options) {
          const { callbacks } = options;
          const beforeFooter = invokeCallbackWithFallback(callbacks, "beforeFooter", this, tooltipItems);
          const footer = invokeCallbackWithFallback(callbacks, "footer", this, tooltipItems);
          const afterFooter = invokeCallbackWithFallback(callbacks, "afterFooter", this, tooltipItems);
          let lines = [];
          lines = pushOrConcat(lines, splitNewlines(beforeFooter));
          lines = pushOrConcat(lines, splitNewlines(footer));
          lines = pushOrConcat(lines, splitNewlines(afterFooter));
          return lines;
        }
        _createItems(options) {
          const active = this._active;
          const data = this.chart.data;
          const labelColors = [];
          const labelPointStyles = [];
          const labelTextColors = [];
          let tooltipItems = [];
          let i2, len;
          for (i2 = 0, len = active.length; i2 < len; ++i2) {
            tooltipItems.push(createTooltipItem(this.chart, active[i2]));
          }
          if (options.filter) {
            tooltipItems = tooltipItems.filter((element, index2, array) => options.filter(element, index2, array, data));
          }
          if (options.itemSort) {
            tooltipItems = tooltipItems.sort((a, b) => options.itemSort(a, b, data));
          }
          each(tooltipItems, (context) => {
            const scoped = overrideCallbacks(options.callbacks, context);
            labelColors.push(invokeCallbackWithFallback(scoped, "labelColor", this, context));
            labelPointStyles.push(invokeCallbackWithFallback(scoped, "labelPointStyle", this, context));
            labelTextColors.push(invokeCallbackWithFallback(scoped, "labelTextColor", this, context));
          });
          this.labelColors = labelColors;
          this.labelPointStyles = labelPointStyles;
          this.labelTextColors = labelTextColors;
          this.dataPoints = tooltipItems;
          return tooltipItems;
        }
        update(changed, replay) {
          const options = this.options.setContext(this.getContext());
          const active = this._active;
          let properties;
          let tooltipItems = [];
          if (!active.length) {
            if (this.opacity !== 0) {
              properties = {
                opacity: 0
              };
            }
          } else {
            const position = positioners[options.position].call(this, active, this._eventPosition);
            tooltipItems = this._createItems(options);
            this.title = this.getTitle(tooltipItems, options);
            this.beforeBody = this.getBeforeBody(tooltipItems, options);
            this.body = this.getBody(tooltipItems, options);
            this.afterBody = this.getAfterBody(tooltipItems, options);
            this.footer = this.getFooter(tooltipItems, options);
            const size = this._size = getTooltipSize(this, options);
            const positionAndSize = Object.assign({}, position, size);
            const alignment = determineAlignment(this.chart, options, positionAndSize);
            const backgroundPoint = getBackgroundPoint(options, positionAndSize, alignment, this.chart);
            this.xAlign = alignment.xAlign;
            this.yAlign = alignment.yAlign;
            properties = {
              opacity: 1,
              x: backgroundPoint.x,
              y: backgroundPoint.y,
              width: size.width,
              height: size.height,
              caretX: position.x,
              caretY: position.y
            };
          }
          this._tooltipItems = tooltipItems;
          this.$context = void 0;
          if (properties) {
            this._resolveAnimations().update(this, properties);
          }
          if (changed && options.external) {
            options.external.call(this, {
              chart: this.chart,
              tooltip: this,
              replay
            });
          }
        }
        drawCaret(tooltipPoint, ctx, size, options) {
          const caretPosition = this.getCaretPosition(tooltipPoint, size, options);
          ctx.lineTo(caretPosition.x1, caretPosition.y1);
          ctx.lineTo(caretPosition.x2, caretPosition.y2);
          ctx.lineTo(caretPosition.x3, caretPosition.y3);
        }
        getCaretPosition(tooltipPoint, size, options) {
          const { xAlign, yAlign } = this;
          const { caretSize, cornerRadius } = options;
          const { topLeft, topRight, bottomLeft, bottomRight } = toTRBLCorners(cornerRadius);
          const { x: ptX, y: ptY } = tooltipPoint;
          const { width, height } = size;
          let x1, x2, x3, y1, y2, y3;
          if (yAlign === "center") {
            y2 = ptY + height / 2;
            if (xAlign === "left") {
              x1 = ptX;
              x2 = x1 - caretSize;
              y1 = y2 + caretSize;
              y3 = y2 - caretSize;
            } else {
              x1 = ptX + width;
              x2 = x1 + caretSize;
              y1 = y2 - caretSize;
              y3 = y2 + caretSize;
            }
            x3 = x1;
          } else {
            if (xAlign === "left") {
              x2 = ptX + Math.max(topLeft, bottomLeft) + caretSize;
            } else if (xAlign === "right") {
              x2 = ptX + width - Math.max(topRight, bottomRight) - caretSize;
            } else {
              x2 = this.caretX;
            }
            if (yAlign === "top") {
              y1 = ptY;
              y2 = y1 - caretSize;
              x1 = x2 - caretSize;
              x3 = x2 + caretSize;
            } else {
              y1 = ptY + height;
              y2 = y1 + caretSize;
              x1 = x2 + caretSize;
              x3 = x2 - caretSize;
            }
            y3 = y1;
          }
          return {
            x1,
            x2,
            x3,
            y1,
            y2,
            y3
          };
        }
        drawTitle(pt, ctx, options) {
          const title = this.title;
          const length = title.length;
          let titleFont, titleSpacing, i2;
          if (length) {
            const rtlHelper = getRtlAdapter(options.rtl, this.x, this.width);
            pt.x = getAlignedX(this, options.titleAlign, options);
            ctx.textAlign = rtlHelper.textAlign(options.titleAlign);
            ctx.textBaseline = "middle";
            titleFont = toFont(options.titleFont);
            titleSpacing = options.titleSpacing;
            ctx.fillStyle = options.titleColor;
            ctx.font = titleFont.string;
            for (i2 = 0; i2 < length; ++i2) {
              ctx.fillText(title[i2], rtlHelper.x(pt.x), pt.y + titleFont.lineHeight / 2);
              pt.y += titleFont.lineHeight + titleSpacing;
              if (i2 + 1 === length) {
                pt.y += options.titleMarginBottom - titleSpacing;
              }
            }
          }
        }
        _drawColorBox(ctx, pt, i2, rtlHelper, options) {
          const labelColor = this.labelColors[i2];
          const labelPointStyle = this.labelPointStyles[i2];
          const { boxHeight, boxWidth } = options;
          const bodyFont = toFont(options.bodyFont);
          const colorX = getAlignedX(this, "left", options);
          const rtlColorX = rtlHelper.x(colorX);
          const yOffSet = boxHeight < bodyFont.lineHeight ? (bodyFont.lineHeight - boxHeight) / 2 : 0;
          const colorY = pt.y + yOffSet;
          if (options.usePointStyle) {
            const drawOptions = {
              radius: Math.min(boxWidth, boxHeight) / 2,
              pointStyle: labelPointStyle.pointStyle,
              rotation: labelPointStyle.rotation,
              borderWidth: 1
            };
            const centerX = rtlHelper.leftForLtr(rtlColorX, boxWidth) + boxWidth / 2;
            const centerY = colorY + boxHeight / 2;
            ctx.strokeStyle = options.multiKeyBackground;
            ctx.fillStyle = options.multiKeyBackground;
            drawPoint(ctx, drawOptions, centerX, centerY);
            ctx.strokeStyle = labelColor.borderColor;
            ctx.fillStyle = labelColor.backgroundColor;
            drawPoint(ctx, drawOptions, centerX, centerY);
          } else {
            ctx.lineWidth = isObject(labelColor.borderWidth) ? Math.max(...Object.values(labelColor.borderWidth)) : labelColor.borderWidth || 1;
            ctx.strokeStyle = labelColor.borderColor;
            ctx.setLineDash(labelColor.borderDash || []);
            ctx.lineDashOffset = labelColor.borderDashOffset || 0;
            const outerX = rtlHelper.leftForLtr(rtlColorX, boxWidth);
            const innerX = rtlHelper.leftForLtr(rtlHelper.xPlus(rtlColorX, 1), boxWidth - 2);
            const borderRadius = toTRBLCorners(labelColor.borderRadius);
            if (Object.values(borderRadius).some((v) => v !== 0)) {
              ctx.beginPath();
              ctx.fillStyle = options.multiKeyBackground;
              addRoundedRectPath(ctx, {
                x: outerX,
                y: colorY,
                w: boxWidth,
                h: boxHeight,
                radius: borderRadius
              });
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = labelColor.backgroundColor;
              ctx.beginPath();
              addRoundedRectPath(ctx, {
                x: innerX,
                y: colorY + 1,
                w: boxWidth - 2,
                h: boxHeight - 2,
                radius: borderRadius
              });
              ctx.fill();
            } else {
              ctx.fillStyle = options.multiKeyBackground;
              ctx.fillRect(outerX, colorY, boxWidth, boxHeight);
              ctx.strokeRect(outerX, colorY, boxWidth, boxHeight);
              ctx.fillStyle = labelColor.backgroundColor;
              ctx.fillRect(innerX, colorY + 1, boxWidth - 2, boxHeight - 2);
            }
          }
          ctx.fillStyle = this.labelTextColors[i2];
        }
        drawBody(pt, ctx, options) {
          const { body } = this;
          const { bodySpacing, bodyAlign, displayColors, boxHeight, boxWidth, boxPadding } = options;
          const bodyFont = toFont(options.bodyFont);
          let bodyLineHeight = bodyFont.lineHeight;
          let xLinePadding = 0;
          const rtlHelper = getRtlAdapter(options.rtl, this.x, this.width);
          const fillLineOfText = function(line) {
            ctx.fillText(line, rtlHelper.x(pt.x + xLinePadding), pt.y + bodyLineHeight / 2);
            pt.y += bodyLineHeight + bodySpacing;
          };
          const bodyAlignForCalculation = rtlHelper.textAlign(bodyAlign);
          let bodyItem, textColor, lines, i2, j, ilen, jlen;
          ctx.textAlign = bodyAlign;
          ctx.textBaseline = "middle";
          ctx.font = bodyFont.string;
          pt.x = getAlignedX(this, bodyAlignForCalculation, options);
          ctx.fillStyle = options.bodyColor;
          each(this.beforeBody, fillLineOfText);
          xLinePadding = displayColors && bodyAlignForCalculation !== "right" ? bodyAlign === "center" ? boxWidth / 2 + boxPadding : boxWidth + 2 + boxPadding : 0;
          for (i2 = 0, ilen = body.length; i2 < ilen; ++i2) {
            bodyItem = body[i2];
            textColor = this.labelTextColors[i2];
            ctx.fillStyle = textColor;
            each(bodyItem.before, fillLineOfText);
            lines = bodyItem.lines;
            if (displayColors && lines.length) {
              this._drawColorBox(ctx, pt, i2, rtlHelper, options);
              bodyLineHeight = Math.max(bodyFont.lineHeight, boxHeight);
            }
            for (j = 0, jlen = lines.length; j < jlen; ++j) {
              fillLineOfText(lines[j]);
              bodyLineHeight = bodyFont.lineHeight;
            }
            each(bodyItem.after, fillLineOfText);
          }
          xLinePadding = 0;
          bodyLineHeight = bodyFont.lineHeight;
          each(this.afterBody, fillLineOfText);
          pt.y -= bodySpacing;
        }
        drawFooter(pt, ctx, options) {
          const footer = this.footer;
          const length = footer.length;
          let footerFont, i2;
          if (length) {
            const rtlHelper = getRtlAdapter(options.rtl, this.x, this.width);
            pt.x = getAlignedX(this, options.footerAlign, options);
            pt.y += options.footerMarginTop;
            ctx.textAlign = rtlHelper.textAlign(options.footerAlign);
            ctx.textBaseline = "middle";
            footerFont = toFont(options.footerFont);
            ctx.fillStyle = options.footerColor;
            ctx.font = footerFont.string;
            for (i2 = 0; i2 < length; ++i2) {
              ctx.fillText(footer[i2], rtlHelper.x(pt.x), pt.y + footerFont.lineHeight / 2);
              pt.y += footerFont.lineHeight + options.footerSpacing;
            }
          }
        }
        drawBackground(pt, ctx, tooltipSize, options) {
          const { xAlign, yAlign } = this;
          const { x, y } = pt;
          const { width, height } = tooltipSize;
          const { topLeft, topRight, bottomLeft, bottomRight } = toTRBLCorners(options.cornerRadius);
          ctx.fillStyle = options.backgroundColor;
          ctx.strokeStyle = options.borderColor;
          ctx.lineWidth = options.borderWidth;
          ctx.beginPath();
          ctx.moveTo(x + topLeft, y);
          if (yAlign === "top") {
            this.drawCaret(pt, ctx, tooltipSize, options);
          }
          ctx.lineTo(x + width - topRight, y);
          ctx.quadraticCurveTo(x + width, y, x + width, y + topRight);
          if (yAlign === "center" && xAlign === "right") {
            this.drawCaret(pt, ctx, tooltipSize, options);
          }
          ctx.lineTo(x + width, y + height - bottomRight);
          ctx.quadraticCurveTo(x + width, y + height, x + width - bottomRight, y + height);
          if (yAlign === "bottom") {
            this.drawCaret(pt, ctx, tooltipSize, options);
          }
          ctx.lineTo(x + bottomLeft, y + height);
          ctx.quadraticCurveTo(x, y + height, x, y + height - bottomLeft);
          if (yAlign === "center" && xAlign === "left") {
            this.drawCaret(pt, ctx, tooltipSize, options);
          }
          ctx.lineTo(x, y + topLeft);
          ctx.quadraticCurveTo(x, y, x + topLeft, y);
          ctx.closePath();
          ctx.fill();
          if (options.borderWidth > 0) {
            ctx.stroke();
          }
        }
        _updateAnimationTarget(options) {
          const chart = this.chart;
          const anims = this.$animations;
          const animX = anims && anims.x;
          const animY = anims && anims.y;
          if (animX || animY) {
            const position = positioners[options.position].call(this, this._active, this._eventPosition);
            if (!position) {
              return;
            }
            const size = this._size = getTooltipSize(this, options);
            const positionAndSize = Object.assign({}, position, this._size);
            const alignment = determineAlignment(chart, options, positionAndSize);
            const point = getBackgroundPoint(options, positionAndSize, alignment, chart);
            if (animX._to !== point.x || animY._to !== point.y) {
              this.xAlign = alignment.xAlign;
              this.yAlign = alignment.yAlign;
              this.width = size.width;
              this.height = size.height;
              this.caretX = position.x;
              this.caretY = position.y;
              this._resolveAnimations().update(this, point);
            }
          }
        }
        _willRender() {
          return !!this.opacity;
        }
        draw(ctx) {
          const options = this.options.setContext(this.getContext());
          let opacity = this.opacity;
          if (!opacity) {
            return;
          }
          this._updateAnimationTarget(options);
          const tooltipSize = {
            width: this.width,
            height: this.height
          };
          const pt = {
            x: this.x,
            y: this.y
          };
          opacity = Math.abs(opacity) < 1e-3 ? 0 : opacity;
          const padding = toPadding(options.padding);
          const hasTooltipContent = this.title.length || this.beforeBody.length || this.body.length || this.afterBody.length || this.footer.length;
          if (options.enabled && hasTooltipContent) {
            ctx.save();
            ctx.globalAlpha = opacity;
            this.drawBackground(pt, ctx, tooltipSize, options);
            overrideTextDirection(ctx, options.textDirection);
            pt.y += padding.top;
            this.drawTitle(pt, ctx, options);
            this.drawBody(pt, ctx, options);
            this.drawFooter(pt, ctx, options);
            restoreTextDirection(ctx, options.textDirection);
            ctx.restore();
          }
        }
        getActiveElements() {
          return this._active || [];
        }
        setActiveElements(activeElements, eventPosition) {
          const lastActive = this._active;
          const active = activeElements.map(({ datasetIndex, index: index2 }) => {
            const meta = this.chart.getDatasetMeta(datasetIndex);
            if (!meta) {
              throw new Error("Cannot find a dataset at index " + datasetIndex);
            }
            return {
              datasetIndex,
              element: meta.data[index2],
              index: index2
            };
          }).filter(({ element }) => element);
          const changed = !_elementsEqual(lastActive, active);
          const positionChanged = this._positionChanged(active, eventPosition);
          if (changed || positionChanged) {
            this._active = active;
            this._eventPosition = eventPosition;
            this._ignoreReplayEvents = true;
            this.update(true);
          }
        }
        handleEvent(e, replay, inChartArea = true) {
          if (replay && this._ignoreReplayEvents) {
            return false;
          }
          this._ignoreReplayEvents = false;
          const options = this.options;
          const lastActive = this._active || [];
          const active = this._getActiveElements(e, lastActive, replay, inChartArea);
          const positionChanged = this._positionChanged(active, e);
          const changed = replay || !_elementsEqual(active, lastActive) || positionChanged;
          if (changed) {
            this._active = active;
            if (options.enabled || options.external) {
              this._eventPosition = {
                x: e.x,
                y: e.y
              };
              this.update(true, replay);
            }
          }
          return changed;
        }
        _getActiveElements(e, lastActive, replay, inChartArea) {
          const options = this.options;
          if (e.type === "mouseout") {
            return [];
          }
          if (!inChartArea) {
            return lastActive.filter((i2) => {
              const controller = this.chart.data.datasets[i2.datasetIndex] && this.chart.getDatasetMeta(i2.datasetIndex).controller;
              return controller && controller.getParsed(i2.index) !== void 0;
            });
          }
          const active = this.chart.getElementsAtEventForMode(e, options.mode, options, replay);
          if (options.reverse) {
            active.reverse();
          }
          return active;
        }
        _positionChanged(active, e) {
          const { caretX, caretY, options } = this;
          const position = positioners[options.position].call(this, active, e);
          return position !== false && (caretX !== position.x || caretY !== position.y);
        }
      };
      plugin_tooltip = {
        id: "tooltip",
        _element: Tooltip,
        positioners,
        afterInit(chart, _args, options) {
          if (options) {
            chart.tooltip = new Tooltip({
              chart,
              options
            });
          }
        },
        beforeUpdate(chart, _args, options) {
          if (chart.tooltip) {
            chart.tooltip.initialize(options);
          }
        },
        reset(chart, _args, options) {
          if (chart.tooltip) {
            chart.tooltip.initialize(options);
          }
        },
        afterDraw(chart) {
          const tooltip = chart.tooltip;
          if (tooltip && tooltip._willRender()) {
            const args = {
              tooltip
            };
            if (chart.notifyPlugins("beforeTooltipDraw", {
              ...args,
              cancelable: true
            }) === false) {
              return;
            }
            tooltip.draw(chart.ctx);
            chart.notifyPlugins("afterTooltipDraw", args);
          }
        },
        afterEvent(chart, args) {
          if (chart.tooltip) {
            const useFinalPosition = args.replay;
            if (chart.tooltip.handleEvent(args.event, useFinalPosition, args.inChartArea)) {
              args.changed = true;
            }
          }
        },
        defaults: {
          enabled: true,
          external: null,
          position: "average",
          backgroundColor: "rgba(0,0,0,0.8)",
          titleColor: "#fff",
          titleFont: {
            weight: "bold"
          },
          titleSpacing: 2,
          titleMarginBottom: 6,
          titleAlign: "left",
          bodyColor: "#fff",
          bodySpacing: 2,
          bodyFont: {},
          bodyAlign: "left",
          footerColor: "#fff",
          footerSpacing: 2,
          footerMarginTop: 6,
          footerFont: {
            weight: "bold"
          },
          footerAlign: "left",
          padding: 6,
          caretPadding: 2,
          caretSize: 5,
          cornerRadius: 6,
          boxHeight: (ctx, opts) => opts.bodyFont.size,
          boxWidth: (ctx, opts) => opts.bodyFont.size,
          multiKeyBackground: "#fff",
          displayColors: true,
          boxPadding: 0,
          borderColor: "rgba(0,0,0,0)",
          borderWidth: 0,
          animation: {
            duration: 400,
            easing: "easeOutQuart"
          },
          animations: {
            numbers: {
              type: "number",
              properties: [
                "x",
                "y",
                "width",
                "height",
                "caretX",
                "caretY"
              ]
            },
            opacity: {
              easing: "linear",
              duration: 200
            }
          },
          callbacks: defaultCallbacks
        },
        defaultRoutes: {
          bodyFont: "font",
          footerFont: "font",
          titleFont: "font"
        },
        descriptors: {
          _scriptable: (name) => name !== "filter" && name !== "itemSort" && name !== "external",
          _indexable: false,
          callbacks: {
            _scriptable: false,
            _indexable: false
          },
          animation: {
            _fallback: false
          },
          animations: {
            _fallback: "animation"
          }
        },
        additionalOptionScopes: [
          "interaction"
        ]
      };
      plugins = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        Colors: plugin_colors,
        Decimation: plugin_decimation,
        Filler: index,
        Legend: plugin_legend,
        SubTitle: plugin_subtitle,
        Title: plugin_title,
        Tooltip: plugin_tooltip
      });
      addIfString = (labels, raw, index2, addedLabels) => {
        if (typeof raw === "string") {
          index2 = labels.push(raw) - 1;
          addedLabels.unshift({
            index: index2,
            label: raw
          });
        } else if (isNaN(raw)) {
          index2 = null;
        }
        return index2;
      };
      validIndex = (index2, max) => index2 === null ? null : _limitValue(Math.round(index2), 0, max);
      CategoryScale = class extends Scale {
        static id = "category";
        static defaults = {
          ticks: {
            callback: _getLabelForValue
          }
        };
        constructor(cfg) {
          super(cfg);
          this._startValue = void 0;
          this._valueRange = 0;
          this._addedLabels = [];
        }
        init(scaleOptions) {
          const added = this._addedLabels;
          if (added.length) {
            const labels = this.getLabels();
            for (const { index: index2, label } of added) {
              if (labels[index2] === label) {
                labels.splice(index2, 1);
              }
            }
            this._addedLabels = [];
          }
          super.init(scaleOptions);
        }
        beforeLayout() {
          super.beforeLayout();
          this._userMin = this.parse(this.options.min);
          this._userMax = this.parse(this.options.max);
        }
        parse(raw, index2) {
          if (isNullOrUndef(raw)) {
            return null;
          }
          const labels = this.getLabels();
          index2 = isFinite(index2) && labels[index2] === raw ? index2 : findOrAddLabel(labels, raw, valueOrDefault(index2, raw), this._addedLabels);
          return validIndex(index2, labels.length - 1);
        }
        determineDataLimits() {
          const { minDefined, maxDefined } = this.getUserBounds();
          let { min, max } = this.getMinMax(true);
          if (this.options.bounds === "ticks") {
            if (!minDefined) {
              min = 0;
            }
            if (!maxDefined) {
              max = this.getLabels().length - 1;
            }
          }
          this.min = min;
          this.max = max;
        }
        buildTicks() {
          const min = this.min;
          const max = this.max;
          const offset = this.options.offset;
          const ticks = [];
          let labels = this.getLabels();
          labels = min === 0 && max === labels.length - 1 ? labels : labels.slice(min, max + 1);
          this._valueRange = Math.max(labels.length - (offset ? 0 : 1), 1);
          this._startValue = this.min - (offset ? 0.5 : 0);
          for (let value = min; value <= max; value++) {
            ticks.push({
              value
            });
          }
          return ticks;
        }
        getLabelForValue(value) {
          return _getLabelForValue.call(this, value);
        }
        configure() {
          super.configure();
          if (!this.isHorizontal()) {
            this._reversePixels = !this._reversePixels;
          }
        }
        getPixelForValue(value) {
          if (typeof value !== "number") {
            value = this.parse(value);
          }
          return value === null ? NaN : this.getPixelForDecimal((value - this._startValue) / this._valueRange);
        }
        getPixelForTick(index2) {
          const ticks = this.ticks;
          if (index2 < 0 || index2 > ticks.length - 1) {
            return null;
          }
          return this.getPixelForValue(ticks[index2].value);
        }
        getValueForPixel(pixel) {
          return Math.round(this._startValue + this.getDecimalForPixel(pixel) * this._valueRange);
        }
        getBasePixel() {
          return this.bottom;
        }
      };
      LinearScaleBase = class extends Scale {
        constructor(cfg) {
          super(cfg);
          this.start = void 0;
          this.end = void 0;
          this._startValue = void 0;
          this._endValue = void 0;
          this._valueRange = 0;
        }
        parse(raw, index2) {
          if (isNullOrUndef(raw)) {
            return null;
          }
          if ((typeof raw === "number" || raw instanceof Number) && !isFinite(+raw)) {
            return null;
          }
          return +raw;
        }
        handleTickRangeOptions() {
          const { beginAtZero } = this.options;
          const { minDefined, maxDefined } = this.getUserBounds();
          let { min, max } = this;
          const setMin = (v) => min = minDefined ? min : v;
          const setMax = (v) => max = maxDefined ? max : v;
          if (beginAtZero) {
            const minSign = sign(min);
            const maxSign = sign(max);
            if (minSign < 0 && maxSign < 0) {
              setMax(0);
            } else if (minSign > 0 && maxSign > 0) {
              setMin(0);
            }
          }
          if (min === max) {
            let offset = max === 0 ? 1 : Math.abs(max * 0.05);
            setMax(max + offset);
            if (!beginAtZero) {
              setMin(min - offset);
            }
          }
          this.min = min;
          this.max = max;
        }
        getTickLimit() {
          const tickOpts = this.options.ticks;
          let { maxTicksLimit, stepSize } = tickOpts;
          let maxTicks;
          if (stepSize) {
            maxTicks = Math.ceil(this.max / stepSize) - Math.floor(this.min / stepSize) + 1;
            if (maxTicks > 1e3) {
              console.warn(`scales.${this.id}.ticks.stepSize: ${stepSize} would result generating up to ${maxTicks} ticks. Limiting to 1000.`);
              maxTicks = 1e3;
            }
          } else {
            maxTicks = this.computeTickLimit();
            maxTicksLimit = maxTicksLimit || 11;
          }
          if (maxTicksLimit) {
            maxTicks = Math.min(maxTicksLimit, maxTicks);
          }
          return maxTicks;
        }
        computeTickLimit() {
          return Number.POSITIVE_INFINITY;
        }
        buildTicks() {
          const opts = this.options;
          const tickOpts = opts.ticks;
          let maxTicks = this.getTickLimit();
          maxTicks = Math.max(2, maxTicks);
          const numericGeneratorOptions = {
            maxTicks,
            bounds: opts.bounds,
            min: opts.min,
            max: opts.max,
            precision: tickOpts.precision,
            step: tickOpts.stepSize,
            count: tickOpts.count,
            maxDigits: this._maxDigits(),
            horizontal: this.isHorizontal(),
            minRotation: tickOpts.minRotation || 0,
            includeBounds: tickOpts.includeBounds !== false
          };
          const dataRange = this._range || this;
          const ticks = generateTicks$1(numericGeneratorOptions, dataRange);
          if (opts.bounds === "ticks") {
            _setMinAndMaxByKey(ticks, this, "value");
          }
          if (opts.reverse) {
            ticks.reverse();
            this.start = this.max;
            this.end = this.min;
          } else {
            this.start = this.min;
            this.end = this.max;
          }
          return ticks;
        }
        configure() {
          const ticks = this.ticks;
          let start = this.min;
          let end = this.max;
          super.configure();
          if (this.options.offset && ticks.length) {
            const offset = (end - start) / Math.max(ticks.length - 1, 1) / 2;
            start -= offset;
            end += offset;
          }
          this._startValue = start;
          this._endValue = end;
          this._valueRange = end - start;
        }
        getLabelForValue(value) {
          return formatNumber(value, this.chart.options.locale, this.options.ticks.format);
        }
      };
      LinearScale = class extends LinearScaleBase {
        static id = "linear";
        static defaults = {
          ticks: {
            callback: Ticks.formatters.numeric
          }
        };
        determineDataLimits() {
          const { min, max } = this.getMinMax(true);
          this.min = isNumberFinite(min) ? min : 0;
          this.max = isNumberFinite(max) ? max : 1;
          this.handleTickRangeOptions();
        }
        computeTickLimit() {
          const horizontal = this.isHorizontal();
          const length = horizontal ? this.width : this.height;
          const minRotation = toRadians(this.options.ticks.minRotation);
          const ratio = (horizontal ? Math.sin(minRotation) : Math.cos(minRotation)) || 1e-3;
          const tickFont = this._resolveTickFontOptions(0);
          return Math.ceil(length / Math.min(40, tickFont.lineHeight / ratio));
        }
        getPixelForValue(value) {
          return value === null ? NaN : this.getPixelForDecimal((value - this._startValue) / this._valueRange);
        }
        getValueForPixel(pixel) {
          return this._startValue + this.getDecimalForPixel(pixel) * this._valueRange;
        }
      };
      log10Floor = (v) => Math.floor(log10(v));
      changeExponent = (v, m) => Math.pow(10, log10Floor(v) + m);
      LogarithmicScale = class extends Scale {
        static id = "logarithmic";
        static defaults = {
          ticks: {
            callback: Ticks.formatters.logarithmic,
            major: {
              enabled: true
            }
          }
        };
        constructor(cfg) {
          super(cfg);
          this.start = void 0;
          this.end = void 0;
          this._startValue = void 0;
          this._valueRange = 0;
        }
        parse(raw, index2) {
          const value = LinearScaleBase.prototype.parse.apply(this, [
            raw,
            index2
          ]);
          if (value === 0) {
            this._zero = true;
            return void 0;
          }
          return isNumberFinite(value) && value > 0 ? value : null;
        }
        determineDataLimits() {
          const { min, max } = this.getMinMax(true);
          this.min = isNumberFinite(min) ? Math.max(0, min) : null;
          this.max = isNumberFinite(max) ? Math.max(0, max) : null;
          if (this.options.beginAtZero) {
            this._zero = true;
          }
          if (this._zero && this.min !== this._suggestedMin && !isNumberFinite(this._userMin)) {
            this.min = min === changeExponent(this.min, 0) ? changeExponent(this.min, -1) : changeExponent(this.min, 0);
          }
          this.handleTickRangeOptions();
        }
        handleTickRangeOptions() {
          const { minDefined, maxDefined } = this.getUserBounds();
          let min = this.min;
          let max = this.max;
          const setMin = (v) => min = minDefined ? min : v;
          const setMax = (v) => max = maxDefined ? max : v;
          if (min === max) {
            if (min <= 0) {
              setMin(1);
              setMax(10);
            } else {
              setMin(changeExponent(min, -1));
              setMax(changeExponent(max, 1));
            }
          }
          if (min <= 0) {
            setMin(changeExponent(max, -1));
          }
          if (max <= 0) {
            setMax(changeExponent(min, 1));
          }
          this.min = min;
          this.max = max;
        }
        buildTicks() {
          const opts = this.options;
          const generationOptions = {
            min: this._userMin,
            max: this._userMax
          };
          const ticks = generateTicks(generationOptions, this);
          if (opts.bounds === "ticks") {
            _setMinAndMaxByKey(ticks, this, "value");
          }
          if (opts.reverse) {
            ticks.reverse();
            this.start = this.max;
            this.end = this.min;
          } else {
            this.start = this.min;
            this.end = this.max;
          }
          return ticks;
        }
        getLabelForValue(value) {
          return value === void 0 ? "0" : formatNumber(value, this.chart.options.locale, this.options.ticks.format);
        }
        configure() {
          const start = this.min;
          super.configure();
          this._startValue = log10(start);
          this._valueRange = log10(this.max) - log10(start);
        }
        getPixelForValue(value) {
          if (value === void 0 || value === 0) {
            value = this.min;
          }
          if (value === null || isNaN(value)) {
            return NaN;
          }
          return this.getPixelForDecimal(value === this.min ? 0 : (log10(value) - this._startValue) / this._valueRange);
        }
        getValueForPixel(pixel) {
          const decimal = this.getDecimalForPixel(pixel);
          return Math.pow(10, this._startValue + decimal * this._valueRange);
        }
      };
      RadialLinearScale = class extends LinearScaleBase {
        static id = "radialLinear";
        static defaults = {
          display: true,
          animate: true,
          position: "chartArea",
          angleLines: {
            display: true,
            lineWidth: 1,
            borderDash: [],
            borderDashOffset: 0
          },
          grid: {
            circular: false
          },
          startAngle: 0,
          ticks: {
            showLabelBackdrop: true,
            callback: Ticks.formatters.numeric
          },
          pointLabels: {
            backdropColor: void 0,
            backdropPadding: 2,
            display: true,
            font: {
              size: 10
            },
            callback(label) {
              return label;
            },
            padding: 5,
            centerPointLabels: false
          }
        };
        static defaultRoutes = {
          "angleLines.color": "borderColor",
          "pointLabels.color": "color",
          "ticks.color": "color"
        };
        static descriptors = {
          angleLines: {
            _fallback: "grid"
          }
        };
        constructor(cfg) {
          super(cfg);
          this.xCenter = void 0;
          this.yCenter = void 0;
          this.drawingArea = void 0;
          this._pointLabels = [];
          this._pointLabelItems = [];
        }
        setDimensions() {
          const padding = this._padding = toPadding(getTickBackdropHeight(this.options) / 2);
          const w = this.width = this.maxWidth - padding.width;
          const h = this.height = this.maxHeight - padding.height;
          this.xCenter = Math.floor(this.left + w / 2 + padding.left);
          this.yCenter = Math.floor(this.top + h / 2 + padding.top);
          this.drawingArea = Math.floor(Math.min(w, h) / 2);
        }
        determineDataLimits() {
          const { min, max } = this.getMinMax(false);
          this.min = isNumberFinite(min) && !isNaN(min) ? min : 0;
          this.max = isNumberFinite(max) && !isNaN(max) ? max : 0;
          this.handleTickRangeOptions();
        }
        computeTickLimit() {
          return Math.ceil(this.drawingArea / getTickBackdropHeight(this.options));
        }
        generateTickLabels(ticks) {
          LinearScaleBase.prototype.generateTickLabels.call(this, ticks);
          this._pointLabels = this.getLabels().map((value, index2) => {
            const label = callback(this.options.pointLabels.callback, [
              value,
              index2
            ], this);
            return label || label === 0 ? label : "";
          }).filter((v, i2) => this.chart.getDataVisibility(i2));
        }
        fit() {
          const opts = this.options;
          if (opts.display && opts.pointLabels.display) {
            fitWithPointLabels(this);
          } else {
            this.setCenterPoint(0, 0, 0, 0);
          }
        }
        setCenterPoint(leftMovement, rightMovement, topMovement, bottomMovement) {
          this.xCenter += Math.floor((leftMovement - rightMovement) / 2);
          this.yCenter += Math.floor((topMovement - bottomMovement) / 2);
          this.drawingArea -= Math.min(this.drawingArea / 2, Math.max(leftMovement, rightMovement, topMovement, bottomMovement));
        }
        getIndexAngle(index2) {
          const angleMultiplier = TAU / (this._pointLabels.length || 1);
          const startAngle = this.options.startAngle || 0;
          return _normalizeAngle(index2 * angleMultiplier + toRadians(startAngle));
        }
        getDistanceFromCenterForValue(value) {
          if (isNullOrUndef(value)) {
            return NaN;
          }
          const scalingFactor = this.drawingArea / (this.max - this.min);
          if (this.options.reverse) {
            return (this.max - value) * scalingFactor;
          }
          return (value - this.min) * scalingFactor;
        }
        getValueForDistanceFromCenter(distance) {
          if (isNullOrUndef(distance)) {
            return NaN;
          }
          const scaledDistance = distance / (this.drawingArea / (this.max - this.min));
          return this.options.reverse ? this.max - scaledDistance : this.min + scaledDistance;
        }
        getPointLabelContext(index2) {
          const pointLabels = this._pointLabels || [];
          if (index2 >= 0 && index2 < pointLabels.length) {
            const pointLabel = pointLabels[index2];
            return createPointLabelContext(this.getContext(), index2, pointLabel);
          }
        }
        getPointPosition(index2, distanceFromCenter, additionalAngle = 0) {
          const angle = this.getIndexAngle(index2) - HALF_PI + additionalAngle;
          return {
            x: Math.cos(angle) * distanceFromCenter + this.xCenter,
            y: Math.sin(angle) * distanceFromCenter + this.yCenter,
            angle
          };
        }
        getPointPositionForValue(index2, value) {
          return this.getPointPosition(index2, this.getDistanceFromCenterForValue(value));
        }
        getBasePosition(index2) {
          return this.getPointPositionForValue(index2 || 0, this.getBaseValue());
        }
        getPointLabelPosition(index2) {
          const { left, top, right, bottom } = this._pointLabelItems[index2];
          return {
            left,
            top,
            right,
            bottom
          };
        }
        drawBackground() {
          const { backgroundColor, grid: { circular } } = this.options;
          if (backgroundColor) {
            const ctx = this.ctx;
            ctx.save();
            ctx.beginPath();
            pathRadiusLine(this, this.getDistanceFromCenterForValue(this._endValue), circular, this._pointLabels.length);
            ctx.closePath();
            ctx.fillStyle = backgroundColor;
            ctx.fill();
            ctx.restore();
          }
        }
        drawGrid() {
          const ctx = this.ctx;
          const opts = this.options;
          const { angleLines, grid, border } = opts;
          const labelCount = this._pointLabels.length;
          let i2, offset, position;
          if (opts.pointLabels.display) {
            drawPointLabels(this, labelCount);
          }
          if (grid.display) {
            this.ticks.forEach((tick, index2) => {
              if (index2 !== 0 || index2 === 0 && this.min < 0) {
                offset = this.getDistanceFromCenterForValue(tick.value);
                const context = this.getContext(index2);
                const optsAtIndex = grid.setContext(context);
                const optsAtIndexBorder = border.setContext(context);
                drawRadiusLine(this, optsAtIndex, offset, labelCount, optsAtIndexBorder);
              }
            });
          }
          if (angleLines.display) {
            ctx.save();
            for (i2 = labelCount - 1; i2 >= 0; i2--) {
              const optsAtIndex = angleLines.setContext(this.getPointLabelContext(i2));
              const { color: color2, lineWidth } = optsAtIndex;
              if (!lineWidth || !color2) {
                continue;
              }
              ctx.lineWidth = lineWidth;
              ctx.strokeStyle = color2;
              ctx.setLineDash(optsAtIndex.borderDash);
              ctx.lineDashOffset = optsAtIndex.borderDashOffset;
              offset = this.getDistanceFromCenterForValue(opts.reverse ? this.min : this.max);
              position = this.getPointPosition(i2, offset);
              ctx.beginPath();
              ctx.moveTo(this.xCenter, this.yCenter);
              ctx.lineTo(position.x, position.y);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        drawBorder() {
        }
        drawLabels() {
          const ctx = this.ctx;
          const opts = this.options;
          const tickOpts = opts.ticks;
          if (!tickOpts.display) {
            return;
          }
          const startAngle = this.getIndexAngle(0);
          let offset, width;
          ctx.save();
          ctx.translate(this.xCenter, this.yCenter);
          ctx.rotate(startAngle);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          this.ticks.forEach((tick, index2) => {
            if (index2 === 0 && this.min >= 0 && !opts.reverse) {
              return;
            }
            const optsAtIndex = tickOpts.setContext(this.getContext(index2));
            const tickFont = toFont(optsAtIndex.font);
            offset = this.getDistanceFromCenterForValue(this.ticks[index2].value);
            if (optsAtIndex.showLabelBackdrop) {
              ctx.font = tickFont.string;
              width = ctx.measureText(tick.label).width;
              ctx.fillStyle = optsAtIndex.backdropColor;
              const padding = toPadding(optsAtIndex.backdropPadding);
              ctx.fillRect(-width / 2 - padding.left, -offset - tickFont.size / 2 - padding.top, width + padding.width, tickFont.size + padding.height);
            }
            renderText(ctx, tick.label, 0, -offset, tickFont, {
              color: optsAtIndex.color,
              strokeColor: optsAtIndex.textStrokeColor,
              strokeWidth: optsAtIndex.textStrokeWidth
            });
          });
          ctx.restore();
        }
        drawTitle() {
        }
      };
      INTERVALS = {
        millisecond: {
          common: true,
          size: 1,
          steps: 1e3
        },
        second: {
          common: true,
          size: 1e3,
          steps: 60
        },
        minute: {
          common: true,
          size: 6e4,
          steps: 60
        },
        hour: {
          common: true,
          size: 36e5,
          steps: 24
        },
        day: {
          common: true,
          size: 864e5,
          steps: 30
        },
        week: {
          common: false,
          size: 6048e5,
          steps: 4
        },
        month: {
          common: true,
          size: 2628e6,
          steps: 12
        },
        quarter: {
          common: false,
          size: 7884e6,
          steps: 4
        },
        year: {
          common: true,
          size: 3154e7
        }
      };
      UNITS = /* @__PURE__ */ Object.keys(INTERVALS);
      TimeScale = class extends Scale {
        static id = "time";
        static defaults = {
          bounds: "data",
          adapters: {},
          time: {
            parser: false,
            unit: false,
            round: false,
            isoWeekday: false,
            minUnit: "millisecond",
            displayFormats: {}
          },
          ticks: {
            source: "auto",
            callback: false,
            major: {
              enabled: false
            }
          }
        };
        constructor(props) {
          super(props);
          this._cache = {
            data: [],
            labels: [],
            all: []
          };
          this._unit = "day";
          this._majorUnit = void 0;
          this._offsets = {};
          this._normalized = false;
          this._parseOpts = void 0;
        }
        init(scaleOpts, opts = {}) {
          const time = scaleOpts.time || (scaleOpts.time = {});
          const adapter = this._adapter = new adapters._date(scaleOpts.adapters.date);
          adapter.init(opts);
          mergeIf(time.displayFormats, adapter.formats());
          this._parseOpts = {
            parser: time.parser,
            round: time.round,
            isoWeekday: time.isoWeekday
          };
          super.init(scaleOpts);
          this._normalized = opts.normalized;
        }
        parse(raw, index2) {
          if (raw === void 0) {
            return null;
          }
          return parse2(this, raw);
        }
        beforeLayout() {
          super.beforeLayout();
          this._cache = {
            data: [],
            labels: [],
            all: []
          };
        }
        determineDataLimits() {
          const options = this.options;
          const adapter = this._adapter;
          const unit = options.time.unit || "day";
          let { min, max, minDefined, maxDefined } = this.getUserBounds();
          function _applyBounds(bounds) {
            if (!minDefined && !isNaN(bounds.min)) {
              min = Math.min(min, bounds.min);
            }
            if (!maxDefined && !isNaN(bounds.max)) {
              max = Math.max(max, bounds.max);
            }
          }
          if (!minDefined || !maxDefined) {
            _applyBounds(this._getLabelBounds());
            if (options.bounds !== "ticks" || options.ticks.source !== "labels") {
              _applyBounds(this.getMinMax(false));
            }
          }
          min = isNumberFinite(min) && !isNaN(min) ? min : +adapter.startOf(Date.now(), unit);
          max = isNumberFinite(max) && !isNaN(max) ? max : +adapter.endOf(Date.now(), unit) + 1;
          this.min = Math.min(min, max - 1);
          this.max = Math.max(min + 1, max);
        }
        _getLabelBounds() {
          const arr = this.getLabelTimestamps();
          let min = Number.POSITIVE_INFINITY;
          let max = Number.NEGATIVE_INFINITY;
          if (arr.length) {
            min = arr[0];
            max = arr[arr.length - 1];
          }
          return {
            min,
            max
          };
        }
        buildTicks() {
          const options = this.options;
          const timeOpts = options.time;
          const tickOpts = options.ticks;
          const timestamps = tickOpts.source === "labels" ? this.getLabelTimestamps() : this._generate();
          if (options.bounds === "ticks" && timestamps.length) {
            this.min = this._userMin || timestamps[0];
            this.max = this._userMax || timestamps[timestamps.length - 1];
          }
          const min = this.min;
          const max = this.max;
          const ticks = _filterBetween(timestamps, min, max);
          this._unit = timeOpts.unit || (tickOpts.autoSkip ? determineUnitForAutoTicks(timeOpts.minUnit, this.min, this.max, this._getLabelCapacity(min)) : determineUnitForFormatting(this, ticks.length, timeOpts.minUnit, this.min, this.max));
          this._majorUnit = !tickOpts.major.enabled || this._unit === "year" ? void 0 : determineMajorUnit(this._unit);
          this.initOffsets(timestamps);
          if (options.reverse) {
            ticks.reverse();
          }
          return ticksFromTimestamps(this, ticks, this._majorUnit);
        }
        afterAutoSkip() {
          if (this.options.offsetAfterAutoskip) {
            this.initOffsets(this.ticks.map((tick) => +tick.value));
          }
        }
        initOffsets(timestamps = []) {
          let start = 0;
          let end = 0;
          let first, last;
          if (this.options.offset && timestamps.length) {
            first = this.getDecimalForValue(timestamps[0]);
            if (timestamps.length === 1) {
              start = 1 - first;
            } else {
              start = (this.getDecimalForValue(timestamps[1]) - first) / 2;
            }
            last = this.getDecimalForValue(timestamps[timestamps.length - 1]);
            if (timestamps.length === 1) {
              end = last;
            } else {
              end = (last - this.getDecimalForValue(timestamps[timestamps.length - 2])) / 2;
            }
          }
          const limit = timestamps.length < 3 ? 0.5 : 0.25;
          start = _limitValue(start, 0, limit);
          end = _limitValue(end, 0, limit);
          this._offsets = {
            start,
            end,
            factor: 1 / (start + 1 + end)
          };
        }
        _generate() {
          const adapter = this._adapter;
          const min = this.min;
          const max = this.max;
          const options = this.options;
          const timeOpts = options.time;
          const minor = timeOpts.unit || determineUnitForAutoTicks(timeOpts.minUnit, min, max, this._getLabelCapacity(min));
          const stepSize = valueOrDefault(options.ticks.stepSize, 1);
          const weekday = minor === "week" ? timeOpts.isoWeekday : false;
          const hasWeekday = isNumber(weekday) || weekday === true;
          const ticks = {};
          let first = min;
          let time, count;
          if (hasWeekday) {
            first = +adapter.startOf(first, "isoWeek", weekday);
          }
          first = +adapter.startOf(first, hasWeekday ? "day" : minor);
          if (adapter.diff(max, min, minor) > 1e5 * stepSize) {
            throw new Error(min + " and " + max + " are too far apart with stepSize of " + stepSize + " " + minor);
          }
          const timestamps = options.ticks.source === "data" && this.getDataTimestamps();
          for (time = first, count = 0; time < max; time = +adapter.add(time, stepSize, minor), count++) {
            addTick(ticks, time, timestamps);
          }
          if (time === max || options.bounds === "ticks" || count === 1) {
            addTick(ticks, time, timestamps);
          }
          return Object.keys(ticks).sort(sorter).map((x) => +x);
        }
        getLabelForValue(value) {
          const adapter = this._adapter;
          const timeOpts = this.options.time;
          if (timeOpts.tooltipFormat) {
            return adapter.format(value, timeOpts.tooltipFormat);
          }
          return adapter.format(value, timeOpts.displayFormats.datetime);
        }
        format(value, format) {
          const options = this.options;
          const formats = options.time.displayFormats;
          const unit = this._unit;
          const fmt = format || formats[unit];
          return this._adapter.format(value, fmt);
        }
        _tickFormatFunction(time, index2, ticks, format) {
          const options = this.options;
          const formatter = options.ticks.callback;
          if (formatter) {
            return callback(formatter, [
              time,
              index2,
              ticks
            ], this);
          }
          const formats = options.time.displayFormats;
          const unit = this._unit;
          const majorUnit = this._majorUnit;
          const minorFormat = unit && formats[unit];
          const majorFormat = majorUnit && formats[majorUnit];
          const tick = ticks[index2];
          const major = majorUnit && majorFormat && tick && tick.major;
          return this._adapter.format(time, format || (major ? majorFormat : minorFormat));
        }
        generateTickLabels(ticks) {
          let i2, ilen, tick;
          for (i2 = 0, ilen = ticks.length; i2 < ilen; ++i2) {
            tick = ticks[i2];
            tick.label = this._tickFormatFunction(tick.value, i2, ticks);
          }
        }
        getDecimalForValue(value) {
          return value === null ? NaN : (value - this.min) / (this.max - this.min);
        }
        getPixelForValue(value) {
          const offsets = this._offsets;
          const pos = this.getDecimalForValue(value);
          return this.getPixelForDecimal((offsets.start + pos) * offsets.factor);
        }
        getValueForPixel(pixel) {
          const offsets = this._offsets;
          const pos = this.getDecimalForPixel(pixel) / offsets.factor - offsets.start;
          return this.min + pos * (this.max - this.min);
        }
        _getLabelSize(label) {
          const ticksOpts = this.options.ticks;
          const tickLabelWidth = this.ctx.measureText(label).width;
          const angle = toRadians(this.isHorizontal() ? ticksOpts.maxRotation : ticksOpts.minRotation);
          const cosRotation = Math.cos(angle);
          const sinRotation = Math.sin(angle);
          const tickFontSize = this._resolveTickFontOptions(0).size;
          return {
            w: tickLabelWidth * cosRotation + tickFontSize * sinRotation,
            h: tickLabelWidth * sinRotation + tickFontSize * cosRotation
          };
        }
        _getLabelCapacity(exampleTime) {
          const timeOpts = this.options.time;
          const displayFormats = timeOpts.displayFormats;
          const format = displayFormats[timeOpts.unit] || displayFormats.millisecond;
          const exampleLabel = this._tickFormatFunction(exampleTime, 0, ticksFromTimestamps(this, [
            exampleTime
          ], this._majorUnit), format);
          const size = this._getLabelSize(exampleLabel);
          const capacity = Math.floor(this.isHorizontal() ? this.width / size.w : this.height / size.h) - 1;
          return capacity > 0 ? capacity : 1;
        }
        getDataTimestamps() {
          let timestamps = this._cache.data || [];
          let i2, ilen;
          if (timestamps.length) {
            return timestamps;
          }
          const metas = this.getMatchingVisibleMetas();
          if (this._normalized && metas.length) {
            return this._cache.data = metas[0].controller.getAllParsedValues(this);
          }
          for (i2 = 0, ilen = metas.length; i2 < ilen; ++i2) {
            timestamps = timestamps.concat(metas[i2].controller.getAllParsedValues(this));
          }
          return this._cache.data = this.normalize(timestamps);
        }
        getLabelTimestamps() {
          const timestamps = this._cache.labels || [];
          let i2, ilen;
          if (timestamps.length) {
            return timestamps;
          }
          const labels = this.getLabels();
          for (i2 = 0, ilen = labels.length; i2 < ilen; ++i2) {
            timestamps.push(parse2(this, labels[i2]));
          }
          return this._cache.labels = this._normalized ? timestamps : this.normalize(timestamps);
        }
        normalize(values) {
          return _arrayUnique(values.sort(sorter));
        }
      };
      TimeSeriesScale = class extends TimeScale {
        static id = "timeseries";
        static defaults = TimeScale.defaults;
        constructor(props) {
          super(props);
          this._table = [];
          this._minPos = void 0;
          this._tableRange = void 0;
        }
        initOffsets() {
          const timestamps = this._getTimestampsForTable();
          const table = this._table = this.buildLookupTable(timestamps);
          this._minPos = interpolate2(table, this.min);
          this._tableRange = interpolate2(table, this.max) - this._minPos;
          super.initOffsets(timestamps);
        }
        buildLookupTable(timestamps) {
          const { min, max } = this;
          const items = [];
          const table = [];
          let i2, ilen, prev, curr, next;
          for (i2 = 0, ilen = timestamps.length; i2 < ilen; ++i2) {
            curr = timestamps[i2];
            if (curr >= min && curr <= max) {
              items.push(curr);
            }
          }
          if (items.length < 2) {
            return [
              {
                time: min,
                pos: 0
              },
              {
                time: max,
                pos: 1
              }
            ];
          }
          for (i2 = 0, ilen = items.length; i2 < ilen; ++i2) {
            next = items[i2 + 1];
            prev = items[i2 - 1];
            curr = items[i2];
            if (Math.round((next + prev) / 2) !== curr) {
              table.push({
                time: curr,
                pos: i2 / (ilen - 1)
              });
            }
          }
          return table;
        }
        _generate() {
          const min = this.min;
          const max = this.max;
          let timestamps = super.getDataTimestamps();
          if (!timestamps.includes(min) || !timestamps.length) {
            timestamps.splice(0, 0, min);
          }
          if (!timestamps.includes(max) || timestamps.length === 1) {
            timestamps.push(max);
          }
          return timestamps.sort((a, b) => a - b);
        }
        _getTimestampsForTable() {
          let timestamps = this._cache.all || [];
          if (timestamps.length) {
            return timestamps;
          }
          const data = this.getDataTimestamps();
          const label = this.getLabelTimestamps();
          if (data.length && label.length) {
            timestamps = this.normalize(data.concat(label));
          } else {
            timestamps = data.length ? data : label;
          }
          timestamps = this._cache.all = timestamps;
          return timestamps;
        }
        getDecimalForValue(value) {
          return (interpolate2(this._table, value) - this._minPos) / this._tableRange;
        }
        getValueForPixel(pixel) {
          const offsets = this._offsets;
          const decimal = this.getDecimalForPixel(pixel) / offsets.factor - offsets.start;
          return interpolate2(this._table, decimal * this._tableRange + this._minPos, true);
        }
      };
      scales = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        CategoryScale,
        LinearScale,
        LogarithmicScale,
        RadialLinearScale,
        TimeScale,
        TimeSeriesScale
      });
      registerables = [
        controllers,
        elements,
        plugins,
        scales
      ];
    }
  });

  // node_modules/chart.js/auto/auto.js
  var auto_exports = {};
  __export(auto_exports, {
    Animation: () => Animation,
    Animations: () => Animations,
    ArcElement: () => ArcElement,
    BarController: () => BarController,
    BarElement: () => BarElement,
    BasePlatform: () => BasePlatform,
    BasicPlatform: () => BasicPlatform,
    BubbleController: () => BubbleController,
    CategoryScale: () => CategoryScale,
    Chart: () => Chart,
    Colors: () => plugin_colors,
    DatasetController: () => DatasetController,
    Decimation: () => plugin_decimation,
    DomPlatform: () => DomPlatform,
    DoughnutController: () => DoughnutController,
    Element: () => Element,
    Filler: () => index,
    Interaction: () => Interaction,
    Legend: () => plugin_legend,
    LineController: () => LineController,
    LineElement: () => LineElement,
    LinearScale: () => LinearScale,
    LogarithmicScale: () => LogarithmicScale,
    PieController: () => PieController,
    PointElement: () => PointElement,
    PolarAreaController: () => PolarAreaController,
    RadarController: () => RadarController,
    RadialLinearScale: () => RadialLinearScale,
    Scale: () => Scale,
    ScatterController: () => ScatterController,
    SubTitle: () => plugin_subtitle,
    Ticks: () => Ticks,
    TimeScale: () => TimeScale,
    TimeSeriesScale: () => TimeSeriesScale,
    Title: () => plugin_title,
    Tooltip: () => plugin_tooltip,
    _adapters: () => adapters,
    _detectPlatform: () => _detectPlatform,
    animator: () => animator,
    controllers: () => controllers,
    default: () => auto_default,
    defaults: () => defaults,
    elements: () => elements,
    layouts: () => layouts,
    plugins: () => plugins,
    registerables: () => registerables,
    registry: () => registry,
    scales: () => scales
  });
  var auto_default;
  var init_auto = __esm({
    "node_modules/chart.js/auto/auto.js"() {
      init_chart();
      init_chart();
      Chart.register(...registerables);
      auto_default = Chart;
    }
  });

  // lib/kapeta/app.ts
  var import_qrcode_generator = __toESM(require_qrcode());

  // lib/kapeta/shops.json
  var shops_default = {
    userArea: "Central, Mati City",
    shops: [],
    products: []
  };

  // lib/kapeta/sync.ts
  var DEVICE_KEY = "kapeta-device-id";
  var TOKEN_KEY = "kapeta-sync-token";
  var ROLE_KEY = "kapeta-sync-role";
  var OUTBOX_KEY = "kapeta-sync-outbox";
  var STATS_KEY = "kapeta-shop-stats";
  var INIT_KEY = "kapeta-sync-init-v1";
  var SINCE_KEY = "kapeta-sync-since";
  var POLL_MS = 2e3;
  var list = (col, sortField = "createdAt", cap = 0) => ({
    cols: [col],
    read: (v) => {
      const out = {};
      if (Array.isArray(v)) {
        for (const r of v) if (r && r.id) out[r.id] = r;
      }
      return { [col]: out };
    },
    write: (m) => {
      let arr = Object.values(m[col] || {});
      arr.sort((a, b) => String(b[sortField] || "").localeCompare(String(a[sortField] || "")));
      if (cap) arr = arr.slice(0, cap);
      return arr;
    }
  });
  var map = (col) => ({
    cols: [col],
    read: (v) => ({ [col]: v && typeof v === "object" && !Array.isArray(v) ? v : {} }),
    write: (m) => m[col] || {}
  });
  var KEYS = {
    "kapeta-orders": list("orders"),
    "kapeta-store-accounts": map("accounts"),
    "kapeta-recovery-requests": list("recovery"),
    "kapeta-admin-activity": list("activity", "createdAt", 200),
    "kapeta-admin-messages": list("messages"),
    "kapeta-reviews": map("reviews"),
    "kapeta-customers": map("customers"),
    "kapeta-store-patch": {
      cols: ["patch.shops", "patch.products", "patch.removed"],
      read: (v) => {
        const p = v && typeof v === "object" ? v : {};
        const removed = {};
        for (const id of Array.isArray(p.removedProductIds) ? p.removedProductIds : []) removed[id] = { id };
        return { "patch.shops": p.shops || {}, "patch.products": p.products || {}, "patch.removed": removed };
      },
      write: (m) => ({
        shops: m["patch.shops"] || {},
        products: m["patch.products"] || {},
        removedProductIds: Object.keys(m["patch.removed"] || {})
      })
    }
  };
  var KEY_OF_COL = {};
  for (const [k, d] of Object.entries(KEYS)) for (const c of d.cols) KEY_OF_COL[c] = k;
  var browser = typeof window !== "undefined" && typeof localStorage !== "undefined";
  var rawSet = null;
  var rawRemove = null;
  var silent = 0;
  var outbox = {};
  var since = {};
  var epoch = null;
  var inflight = null;
  var again = false;
  var timer = null;
  var flushTimer = null;
  var started = null;
  var online = true;
  var parse = (raw, fallback) => {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function deviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      rawSet.call(localStorage, DEVICE_KEY, id);
    }
    return id;
  }
  function saveOutbox() {
    try {
      rawSet.call(localStorage, OUTBOX_KEY, JSON.stringify(outbox));
    } catch (_) {
    }
  }
  function loadSince() {
    if (!localStorage.getItem("kapeta-store-patch")) {
      since = {};
      epoch = null;
      return;
    }
    const saved = parse(localStorage.getItem(SINCE_KEY), null);
    if (saved && saved.role === (localStorage.getItem(ROLE_KEY) || "guest")) {
      since = saved.since && typeof saved.since === "object" ? saved.since : {};
      epoch = saved.epoch ?? null;
    } else {
      since = {};
      epoch = null;
    }
  }
  function saveSince() {
    try {
      rawSet.call(
        localStorage,
        SINCE_KEY,
        JSON.stringify({ role: localStorage.getItem(ROLE_KEY) || "guest", epoch, since })
      );
    } catch (_) {
    }
  }
  function resetSince() {
    since = {};
    epoch = null;
    try {
      rawRemove.call(localStorage, SINCE_KEY);
    } catch (_) {
    }
  }
  function mergeOp(a, b) {
    if (!a) return b;
    if (b.del && !b.set) return { id: b.id, del: true };
    return { id: b.id, del: a.del || b.del || void 0, set: { ...a.set || {}, ...b.set || {} } };
  }
  function enqueue(col, op) {
    const box = outbox[col] = outbox[col] || {};
    box[op.id] = mergeOp(box[op.id], op);
  }
  function diffKey(key, prevRaw, nextRaw) {
    const def = KEYS[key];
    const prev = def.read(parse(prevRaw, null));
    const next = def.read(parse(nextRaw, null));
    for (const col of def.cols) {
      const a = prev[col] || {};
      const b = next[col] || {};
      for (const id of Object.keys(b)) {
        const nb = b[id];
        const pa = a[id];
        if (!pa || typeof nb !== "object" || nb === null) {
          if (!pa || !same(pa, nb)) enqueue(col, { id, set: typeof nb === "object" && nb ? nb : { value: nb } });
          continue;
        }
        const set2 = {};
        for (const k of Object.keys(nb)) {
          if (k.startsWith("_")) continue;
          if (!same(pa[k], nb[k])) set2[k] = nb[k];
        }
        if (Object.keys(set2).length) enqueue(col, { id, set: set2 });
      }
      for (const id of Object.keys(a)) if (!(id in b)) enqueue(col, { id, del: true });
    }
  }
  function install() {
    if (!browser || rawSet) return;
    rawSet = Storage.prototype.setItem;
    rawRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function(k, v) {
      if (this === window.localStorage && KEYS[k] && !silent) {
        const prev = this.getItem(k);
        rawSet.call(this, k, v);
        try {
          diffKey(k, prev, v);
          saveOutbox();
          scheduleFlush();
        } catch (_) {
        }
        return;
      }
      return rawSet.call(this, k, v);
    };
    outbox = parse(localStorage.getItem(OUTBOX_KEY), {}) || {};
    loadSince();
  }
  function writeSilently(key, value) {
    const next = JSON.stringify(value);
    if (localStorage.getItem(key) === next) return false;
    silent += 1;
    try {
      rawSet.call(localStorage, key, next);
    } finally {
      silent -= 1;
    }
    return true;
  }
  function scheduleFlush() {
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => exchange(), 40);
  }
  function token() {
    return localStorage.getItem(TOKEN_KEY) || "";
  }
  function headers() {
    const h = { "content-type": "application/json", "x-kt-device": deviceId() };
    const t = token();
    if (t) h["x-kt-token"] = t;
    return h;
  }
  function applyResponse(res) {
    const touched = /* @__PURE__ */ new Set();
    const byKey = {};
    if (res.epoch != null) epoch = Number(res.epoch);
    for (const [col, payload] of Object.entries(res.cols || {})) {
      since[col] = payload.rev;
      const key = KEY_OF_COL[col];
      if (!key) continue;
      (byKey[key] = byKey[key] || {})[col] = payload.full || {};
    }
    saveSince();
    for (const [key, remoteCols] of Object.entries(byKey)) {
      const def = KEYS[key];
      const local = def.read(parse(localStorage.getItem(key), null));
      const merged = {};
      for (const col of def.cols) {
        const remote = remoteCols[col];
        const lc = local[col] || {};
        if (!remote) {
          merged[col] = lc;
          continue;
        }
        const pend = outbox[col] || {};
        const out = {};
        for (const [id, r] of Object.entries(remote)) {
          const l = lc[id];
          if (pend[id] && !pend[id].del && l) out[id] = l;
          else if (col === "accounts" && l && l.password && !r.password) out[id] = { ...r, password: l.password };
          else out[id] = r;
        }
        for (const [id, l] of Object.entries(lc)) {
          if (!(id in remote) && pend[id] && !pend[id].del) out[id] = l;
        }
        merged[col] = out;
      }
      if (writeSilently(key, def.write(merged))) touched.add(key);
    }
    return touched;
  }
  function notify(touched) {
    if (!touched.size) return;
    Sync.onApplied?.(touched);
    for (const key of touched) {
      try {
        window.dispatchEvent(new StorageEvent("storage", { key }));
      } catch (_) {
      }
    }
    window.dispatchEvent(new CustomEvent("kapeta:sync", { detail: { keys: [...touched] } }));
  }
  function queueInitialUpload() {
    if (localStorage.getItem(INIT_KEY)) return;
    for (const [key, def] of Object.entries(KEYS)) {
      const local = def.read(parse(localStorage.getItem(key), null));
      for (const col of def.cols) {
        for (const [id, rec] of Object.entries(local[col] || {})) {
          if (col === "accounts" && (rec.isDemo || id === "DEMO" || id.startsWith("~") || rec.status && rec.status !== "pending")) continue;
          enqueue(col, { id, set: rec });
        }
      }
    }
    saveOutbox();
  }
  async function exchange() {
    if (!browser) return;
    if (inflight) {
      again = true;
      return inflight;
    }
    const sent = outbox;
    outbox = {};
    saveOutbox();
    inflight = (async () => {
      try {
        const ops = {};
        for (const [col, box] of Object.entries(sent)) {
          const arr = Object.values(box);
          if (arr.length) ops[col] = arr;
        }
        const resp = await fetch("/api/sync", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({ since, epoch, ops }),
          cache: "no-store"
        });
        if (!resp.ok) throw new Error(`sync ${resp.status}`);
        const data = await resp.json();
        online = true;
        if (!localStorage.getItem(INIT_KEY)) rawSet.call(localStorage, INIT_KEY, "1");
        if (data.invalid && token()) {
          handleKicked();
          resetSince();
          return;
        }
        const touched = applyResponse(data);
        if (data.stats) {
          const next = JSON.stringify(data.stats);
          if (localStorage.getItem(STATS_KEY) !== next) {
            rawSet.call(localStorage, STATS_KEY, next);
            touched.add(STATS_KEY);
          }
        }
        notify(touched);
      } catch (_) {
        online = false;
        for (const [col, ops] of Object.entries(sent)) {
          for (const op of Object.values(ops)) {
            const box = outbox[col] = outbox[col] || {};
            box[op.id] = box[op.id] ? mergeOp(op, box[op.id]) : op;
          }
        }
        saveOutbox();
      } finally {
        inflight = null;
        if (again) {
          again = false;
          scheduleFlush();
        }
      }
    })();
    return inflight;
  }
  function clearCustomerMirror() {
    for (const k of ["kapeta-orders", "kapeta-customers", "kapeta-reviews"]) rawRemove.call(localStorage, k);
    for (const c of ["orders", "customers", "reviews"]) delete outbox[c];
    delete since.orders;
    delete since.customers;
    delete since.reviews;
    saveOutbox();
  }
  function handleKicked() {
    const role = localStorage.getItem(ROLE_KEY) || "";
    rawRemove.call(localStorage, TOKEN_KEY);
    rawRemove.call(localStorage, ROLE_KEY);
    if (role === "customer") {
      clearCustomerMirror();
    } else if (role === "partner") {
      rawRemove.call(localStorage, "kapeta-owner-shop");
      rawRemove.call(localStorage, "kapeta-owner-session");
    } else if (role === "admin") {
      rawRemove.call(localStorage, "kapeta-admin-session");
    }
    window.dispatchEvent(new CustomEvent("kapeta:kicked", { detail: { role } }));
  }
  async function authCall(body) {
    let resp;
    try {
      resp = await fetch("/api/sync/auth", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(body),
        cache: "no-store"
      });
    } catch (_) {
      const err = new Error("Cannot reach the server. Check your connection.");
      err.code = "OFFLINE";
      throw err;
    }
    const data = await resp.json().catch(() => ({}));
    if (!data.ok) {
      const err = new Error(data.error || "Something went wrong.");
      err.code = data.code || "";
      err.storeId = data.storeId || "";
      throw err;
    }
    return data;
  }
  async function takeToken(data) {
    rawSet.call(localStorage, TOKEN_KEY, data.token);
    rawSet.call(localStorage, ROLE_KEY, data.role);
    resetSince();
    // Seed profile immediately so the topnav shows the avatar before sync finishes.
    if (data.role === "customer" && data.customer && data.customer.id) {
      rawSet.call(localStorage, "kapeta-customers", JSON.stringify({ [data.customer.id]: data.customer }));
    }
    // Don't block login on a slow tunnel sync — start pull, wait briefly, continue in background.
    const pull = exchange();
    await Promise.race([pull, new Promise((r) => setTimeout(r, 700))]);
  }
  var Sync = {
    onApplied: null,
    get online() {
      return online;
    },
    role() {
      return localStorage.getItem(ROLE_KEY) || "guest";
    },
    /** Start watching + polling. Resolves after the first pull (or 2.5 s). */
    start() {
      if (!browser) return Promise.resolve();
      if (started) return started;
      install();
      deviceId();
      queueInitialUpload();
      const first = exchange();
      started = Promise.race([first, new Promise((r) => setTimeout(r, 2500))]).then(() => {
        clearInterval(timer);
        timer = setInterval(() => {
          if (!document.hidden) exchange();
        }, POLL_MS);
        document.addEventListener("visibilitychange", () => !document.hidden && exchange());
        window.addEventListener("online", () => exchange());
      });
      return started;
    },
    /** Push now and pull now. */
    now() {
      return exchange();
    },
    /** One browser = one role. Logging into another role clears the previous one (demo-friendly). */
    assertFree(wanted) {
      const role = this.role();
      if (role === "guest" || role === wanted) return;
      const err = new Error(
        wanted === "customer" ? `This browser is signed in as ${role === "admin" ? "Admin" : "a caf\xE9"}. Log out there first, or use another browser or a private window.` : "A customer is signed in on this browser. Log out of the customer account first, or use another browser or a private window."
      );
      err.code = "ROLE_BUSY";
      throw err;
    },
    /** Drop any other role's local session so a new login can take over this browser. */
    async clearOtherRole(wanted) {
      const role = this.role();
      if (role === "guest" || role === wanted) return;
      try {
        if (token()) {
          await Promise.race([
            authCall({ action: "logout" }),
            new Promise((r) => setTimeout(r, 500))
          ]);
        }
      } catch (_) {
      }
      rawRemove.call(localStorage, TOKEN_KEY);
      rawRemove.call(localStorage, ROLE_KEY);
      if (role === "customer") clearCustomerMirror();
      if (role === "partner") {
        rawRemove.call(localStorage, "kapeta-owner-shop");
        rawRemove.call(localStorage, "kapeta-owner-session");
      }
      if (role === "admin") rawRemove.call(localStorage, "kapeta-admin-session");
      resetSince();
    },
    async customerRegister(fields) {
      install();
      await this.clearOtherRole("customer");
      this.assertFree("customer");
      const data = await authCall({ action: "c-register", ...fields });
      clearCustomerMirror();
      await takeToken(data);
      return data;
    },
    /** Where a paid order stands in the café's line (customer only). */
    async queueFor(orderId) {
      const res = await fetch("/api/queue?orderId=" + encodeURIComponent(orderId), { headers: headers(), cache: "no-store" });
      if (!res.ok) throw new Error("queue");
      return res.json();
    },
    /**
     * Counter: add a walk-in. Only the server can hand out the next number in the line,
     * so this needs a connection. Returns the saved order (already paid, Preparing, with its number).
     */
    async walkin(payload) {
      install();
      let res;
      try {
        res = await fetch("/api/walkin", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(payload),
          cache: "no-store"
        });
      } catch (_) {
        const err = new Error("Connection needed to add a walk-in. Check your internet and try again.");
        err.code = "OFFLINE";
        throw err;
      }
      const data = await res.json().catch(() => ({}));
      if (!data.ok || !data.order) {
        const err = new Error(data.error || "Could not add the walk-in.");
        err.code = data.code || "";
        throw err;
      }
      const key = "kapeta-orders";
      const mine = parse(localStorage.getItem(key), []);
      const rows = Array.isArray(mine) ? mine : [];
      if (!rows.some((o) => o && o.id === data.order.id)) {
        rows.unshift(data.order);
        if (writeSilently(key, rows)) notify(/* @__PURE__ */ new Set([key]));
      }
      return data.order;
    },
    async customerLogin({ email, password }) {
      install();
      await this.clearOtherRole("customer");
      this.assertFree("customer");
      const data = await authCall({ action: "c-login", email, password });
      clearCustomerMirror();
      await takeToken(data);
      return data;
    },
    async customerPassword({ password, newPassword }) {
      return authCall({ action: "c-password", password, newPassword });
    },
    async customerDelete({ password }) {
      await authCall({ action: "c-delete", password });
      clearCustomerMirror();
      rawRemove.call(localStorage, TOKEN_KEY);
      rawRemove.call(localStorage, ROLE_KEY);
      resetSince();
      exchange();
    },
    async login({ storeId, password, force = false }) {
      install();
      await this.clearOtherRole("partner");
      this.assertFree("partner");
      const data = await authCall({ action: "login", storeId, password, force });
      await takeToken(data);
      silent += 1;
      try {
        const accounts = parse(localStorage.getItem("kapeta-store-accounts"), {}) || {};
        const id = data.storeId;
        const pw = String(password).trim();
        if (id) {
          accounts[id] = {
            ...(accounts[id] || {}),
            storeId: id,
            shopId: data.shopId || (accounts[id] && accounts[id].shopId) || "",
            status: (accounts[id] && accounts[id].status) || "approved",
            password: pw
          };
          rawSet.call(localStorage, "kapeta-store-accounts", JSON.stringify(accounts));
        }
      } finally {
        silent -= 1;
      }
      return data;
    },
    async adminLogin({ user, password }) {
      install();
      await this.clearOtherRole("admin");
      this.assertFree("admin");
      const data = await authCall({ action: "admin-login", user, password });
      await takeToken(data);
      return data;
    },
    async logout() {
      if (!browser) return;
      const wasCustomer = this.role() === "customer";
      try {
        if (token()) await authCall({ action: "logout" });
      } catch (_) {
      }
      rawRemove.call(localStorage, TOKEN_KEY);
      rawRemove.call(localStorage, ROLE_KEY);
      if (wasCustomer) clearCustomerMirror();
      resetSince();
      exchange();
    },
    async recoverStart(storeId) {
      install();
      const data = await authCall({ action: "recover-start", storeId });
      resetSince();
      await exchange();
      return data.request;
    },
    async recoverFinish(requestId, newPassword) {
      install();
      return authCall({ action: "recover-finish", requestId, newPassword });
    }
  };
  if (browser) install();

  // lib/kapeta/app.ts
  var SHOP_KEY = "kapeta-shop-id";
  var CART_KEY = "kapeta-cart";
  var ORDERS_KEY = "kapeta-orders";
  var ORDER_KEY = "kapeta-order-id";
  var OWNER_KEY = "kapeta-owner-shop";
  var STORE_ACCOUNTS_KEY = "kapeta-store-accounts";
  var STORE_PATCH_KEY = "kapeta-store-patch";
  var QR_VALID_MS = 20 * 60 * 1e3;
  var ORDER_STATUSES = [
    { id: "placed", label: "Placed" },
    { id: "preparing", label: "Preparing" },
    { id: "ready", label: "Ready for pickup" },
    { id: "completed", label: "Completed" },
    { id: "cancelled", label: "Cancelled" }
  ];
  var ACTIVE_ORDER_STATUSES = ["placed", "preparing", "ready"];
  var SESSION_KEY = "kapeta-owner-session";
  var DEVICE_KEY2 = "kapeta-device-id";
  var RECOVERY_KEY = "kapeta-recovery-requests";
  var RECOVERY_TTL_MS = 15 * 60 * 1e3;
  var ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var Icons = {
    key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8"/><path d="m17 6 3 3"/><path d="m14 9 2 2"/></svg>`,
    cup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2"/><path d="M10 2v2"/><path d="M14 2v2"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    receipt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 3 2V2l-3 2-3-2-3 2-3-2-3 2Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>`,
    ticket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4Z"/><path d="M9 7v10"/></svg>`,
    route: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M12 19h4a3 3 0 0 0 3-3v-2"/><path d="M8 5H6a3 3 0 0 0-3 3v2"/><path d="M12 5h2a3 3 0 0 1 3 3v1"/><path d="M12 19h-2a3 3 0 0 1-3-3v-1"/></svg>`,
    barkada: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5Z"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`,
    map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15"/><path d="M15 6v15"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.9 6.9L22 10l-5 4.6L18.2 22 12 18.3 5.8 22 7 14.6 2 10l7.1-1.1L12 2z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
    store: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>`,
    scan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>`,
    sales: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 16v-5"/><path d="M12 16V8"/><path d="M17 16v-9"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`,
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`
  };
  var KapeTa = {
    data: null,
    async load() {
      if (this.data) return this.data;
      let seed = shops_default;
      try {
        const res = await fetch("/data/shops.json", { cache: "no-store" });
        if (res.ok) seed = await res.json();
      } catch (_) {
      }
      this._seed = seed; this.data = JSON.parse(JSON.stringify(seed));
      Sync.onApplied = (keys) => {
        if (keys.has(STORE_PATCH_KEY)) this.reloadCatalog();
      };
      const hasCached = typeof localStorage !== "undefined" && !!localStorage.getItem(STORE_PATCH_KEY);
      if (hasCached) {
        this.applyStorePatch();
        this.normalizeCatalog();
        Sync.start();
        return this.data;
      }
      await Sync.start();
      this.applyStorePatch();
      this.normalizeCatalog();
      return this.data;
    },
    /** Rebuild the live catalog after the server sent new café edits. */
    reloadCatalog() {
      if (!this.data) return;
      const fresh = JSON.parse(JSON.stringify(this._seed || shops_default));
      this.data.shops = fresh.shops;
      this.data.products = fresh.products;
      this.applyStorePatch();
      this.normalizeCatalog();
    },
    getStorePatch() {
      try {
        const raw = localStorage.getItem(STORE_PATCH_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
          shops: parsed.shops || {},
          products: parsed.products || {},
          removedProductIds: parsed.removedProductIds || []
        };
      } catch (_) {
        return { shops: {}, products: {}, removedProductIds: [] };
      }
    },
    saveStorePatch(patch) {
      try {
        localStorage.setItem(STORE_PATCH_KEY, JSON.stringify(patch));
      } catch (_) {
        throw new Error("Storage is full. Try a smaller photo or remove some photos.");
      }
    },
    applyStorePatch() {
      if (!this.data) return;
      const patch = this.getStorePatch();
      const shopMap = new Map(this.data.shops.map((s) => [s.id, s]));
      for (const [id, fields] of Object.entries(patch.shops)) {
        const base = shopMap.get(id) || { id };
        shopMap.set(id, { ...base, ...fields });
      }
      this.data.shops = [...shopMap.values()];
      const byId = new Map(this.data.products.map((p) => [p.id, p]));
      for (const id of patch.removedProductIds) byId.delete(id);
      for (const [id, p] of Object.entries(patch.products)) byId.set(id, p);
      this.data.products = [...byId.values()];
    },
    normalizeCatalog() {
      if (!this.data?.products) return;
      this.data.products = this.data.products.map((p) => this.normalizeProduct(p));
      this.applyCustomerDistance();
    },
    /** A signed-in customer sees real distances from the location saved on their account. */
    applyCustomerDistance() {
      const me = this.isCustomerIn() ? this.customer() : null;
      if (!me || !this.data?.shops) return;
      for (const s of this.data.shops) {
        const d = this.kmBetween(me.lat, me.lng, s.lat, s.lng);
        if (d != null) s.distanceKm = d;
      }
    },
    normalizeProduct(p) {
      const product = { ...p };
      const sizes = Array.isArray(product.sizes) ? product.sizes : [];
      product.sizes = sizes.map((s) => ({
        ...s,
        available: s.available !== false
      }));
      if (!product.sizeStyle) {
        if (!product.sizes.length) product.sizeStyle = "none";
        else if (product.sizes.some((s) => /\boz\b/i.test(s.name))) product.sizeStyle = "oz";
        else product.sizeStyle = "sml";
      }
      if (product.available == null) product.available = true;
      if (!product.image) product.image = "/no-photo.svg";
      if (product.sortOrder != null) product.sortOrder = Number(product.sortOrder);
      return product;
    },
    /** True when src is missing or the shared /no-photo.svg placeholder. */
    isPlaceholderImage(src) {
      const s = String(src || "").trim();
      if (!s) return true;
      return s === "/no-photo.svg" || /(?:^|\/)no-photo\.svg(?:\?|$)/i.test(s);
    },
    /** Cover stays placeholder until the partner uploads a real café photo. */
    isCoverPlaceholder(shop) {
      if (!shop) return true;
      if (shop.coverPlaceholder === true) return true;
      if (shop.coverPlaceholder === false) return this.isPlaceholderImage(shop.image);
      return this.isPlaceholderImage(shop.image);
    },
    persistShop(shopId, fields) {
      const next = { ...fields };
      if (Object.prototype.hasOwnProperty.call(fields, "image")) {
        next.coverPlaceholder = this.isPlaceholderImage(fields.image);
        if (next.coverPlaceholder && !String(fields.image || "").trim()) {
          next.image = "/no-photo.svg";
        }
      }
      const patch = this.getStorePatch();
      patch.shops[shopId] = { ...patch.shops[shopId] || {}, ...next };
      this.saveStorePatch(patch);
      const idx = this.data.shops.findIndex((s) => s.id === shopId);
      if (idx >= 0) this.data.shops[idx] = { ...this.data.shops[idx], ...next };
      this.syncStoreAccountFromShop(shopId);
      return this.shop(shopId);
    },
    /** Keep Partner account card in sync with live shop fields Admin/Partner edit */
    syncStoreAccountFromShop(shopId) {
      const shop = this.shop(shopId);
      const account = this.getAccountByShopId(shopId);
      if (!shop || !account) return null;
      const accounts = this.getStoreAccounts();
      const next = {
        ...account,
        shopName: shop.name || account.shopName,
        area: shop.area || account.area,
        address: shop.address || account.address
      };
      accounts[account.storeId] = next;
      this.saveStoreAccounts(accounts);
      return next;
    },
    categorySlug(name) {
      const base = String(name || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "category";
      return base;
    },
    addCategory(shopId, name) {
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      const label = String(name || "").trim();
      if (!label) throw new Error("Enter a category name.");
      const cats = [...shop.categories || []];
      if (cats.some((c) => c.name.toLowerCase() === label.toLowerCase())) {
        throw new Error("Category already exists.");
      }
      let id = this.categorySlug(label);
      let n = 2;
      while (cats.some((c) => c.id === id)) id = `${this.categorySlug(label)}-${n++}`;
      cats.push({ id, name: label });
      return this.persistShop(shopId, { categories: cats });
    },
    updateCategory(shopId, categoryId, name) {
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      const label = String(name || "").trim();
      if (!label) throw new Error("Enter a category name.");
      const cats = (shop.categories || []).map(
        (c) => c.id === categoryId ? { ...c, name: label } : c
      );
      if (!cats.some((c) => c.id === categoryId)) throw new Error("Category not found.");
      return this.persistShop(shopId, { categories: cats });
    },
    removeCategory(shopId, categoryId) {
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      const cats = shop.categories || [];
      if (cats.length <= 1) throw new Error("Keep at least one category.");
      const inUse = this.productsOf(shopId).filter((p) => p.category === categoryId);
      const fallback = cats.find((c) => c.id !== categoryId);
      if (!fallback) throw new Error("No fallback category.");
      for (const p of inUse) {
        this.persistProduct({ ...p, category: fallback.id });
      }
      const next = cats.filter((c) => c.id !== categoryId);
      return this.persistShop(shopId, { categories: next });
    },
    persistProduct(product) {
      const normalized = this.normalizeProduct(product);
      const patch = this.getStorePatch();
      patch.products[normalized.id] = normalized;
      patch.removedProductIds = (patch.removedProductIds || []).filter((id) => id !== normalized.id);
      this.saveStorePatch(patch);
      const idx = this.data.products.findIndex((p) => p.id === normalized.id);
      if (idx >= 0) this.data.products[idx] = normalized;
      else this.data.products.push(normalized);
      return normalized;
    },
    removeProduct(productId) {
      const patch = this.getStorePatch();
      delete patch.products[productId];
      if (!patch.removedProductIds.includes(productId)) patch.removedProductIds.push(productId);
      this.saveStorePatch(patch);
      this.data.products = this.data.products.filter((p) => p.id !== productId);
    },
    /** Persist display order for a shop's products (ids in desired order). */
    reorderProducts(shopId, orderedIds = []) {
      const ids = orderedIds.map(String);
      const mine = this.productsOf(shopId);
      const byId = new Map(mine.map((p) => [p.id, p]));
      const seen = /* @__PURE__ */ new Set();
      let i2 = 0;
      for (const id of ids) {
        const p = byId.get(id);
        if (!p || seen.has(id)) continue;
        seen.add(id);
        this.persistProduct({ ...p, sortOrder: i2 * 10 });
        i2 += 1;
      }
      for (const p of mine) {
        if (seen.has(p.id)) continue;
        this.persistProduct({ ...p, sortOrder: i2 * 10 });
        i2 += 1;
      }
      return this.productsOf(shopId);
    },
    /** Copy a product for quick variants. */
    duplicateProduct(productId) {
      const src = this.product(productId);
      if (!src) throw new Error("Product not found.");
      const copy = JSON.parse(JSON.stringify(this.normalizeProduct(src)));
      copy.id = `p-${Date.now().toString(36)}`;
      copy.name = `${String(copy.name || "Item").trim()} (copy)`;
      const siblings = this.productsOf(src.shopId);
      const maxSort = siblings.reduce((m, p) => Math.max(m, Number.isFinite(p.sortOrder) ? p.sortOrder : 0), 0);
      copy.sortOrder = maxSort + 10;
      return this.persistProduct(copy);
    },
    /** Bulk 86 / restore: set available for all products in a category. */
    setCategoryAvailable(shopId, categoryId, available) {
      const list2 = this.productsOf(shopId).filter((p) => p.category === categoryId);
      if (!list2.length) throw new Error("No products in this category.");
      for (const p of list2) {
        this.persistProduct({ ...p, available: !!available });
      }
      return list2.length;
    },
    sizeAvailable(product, sizeName) {
      if (!product?.sizes?.length) return !!product?.available;
      const size = product.sizes.find((s) => s.name === sizeName);
      return !!(product.available && size && size.available !== false);
    },
    orderableSizes(product) {
      if (!product?.available) return [];
      if (!product.sizes?.length) return product.available ? [{ name: "", price: product.price ?? 0, available: true }] : [];
      return product.sizes.filter((s) => s.available !== false);
    },
    /** Browse is open (discovery-first). A login is only asked when adding to the bag. */
    requireName() {
    },
    /** serve cleanUrls drops ?id= when redirecting *.html — use this helper */
    readShopId() {
      const q = new URLSearchParams(location.search).get("id");
      if (q) {
        sessionStorage.setItem(SHOP_KEY, q);
        return q;
      }
      const hash2 = location.hash.replace(/^#/, "");
      if (hash2) {
        sessionStorage.setItem(SHOP_KEY, hash2);
        return hash2;
      }
      return sessionStorage.getItem(SHOP_KEY) || "";
    },
    openShop(id) {
      sessionStorage.setItem(SHOP_KEY, id);
      location.href = `shop?id=${encodeURIComponent(id)}`;
    },
    shop(id) {
      return this.data.shops.find((s) => s.id === id);
    },
    productsOf(shopId) {
      return this.data.products.filter((p) => p.shopId === shopId).map((p) => this.normalizeProduct(p)).sort((a, b) => {
        const ao = Number.isFinite(a.sortOrder) ? a.sortOrder : Number.MAX_SAFE_INTEGER / 4;
        const bo = Number.isFinite(b.sortOrder) ? b.sortOrder : Number.MAX_SAFE_INTEGER / 4;
        if (ao !== bo) return ao - bo;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
    },
    product(id) {
      return this.data.products.find((p) => p.id === id);
    },
    peso(n) {
      return `\u20B1${Number(n).toLocaleString("en-PH")}`;
    },
    fromPrice(product) {
      if (product.sizes?.length) {
        const min = Math.min(...product.sizes.map((s) => s.price));
        return product.sizes.length > 1 ? `from ${this.peso(min)}` : this.peso(min);
      }
      return this.peso(product.price ?? 0);
    },
    time12(hhmm) {
      const [h, m] = String(hhmm).split(":").map(Number);
      const suffix = h >= 12 ? "PM" : "AM";
      const hour = h % 12 === 0 ? 12 : h % 12;
      return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
    },
    sortedShops({ openOnly = false, query = "", area = "all" } = {}) {
      const q = query.trim().toLowerCase();
      return [...this.data.shops].filter((s) => this.isShopApprovedForCustomers(s.id)).filter((s) => openOnly ? s.open : true).filter((s) => area === "all" ? true : s.area === area).filter((s) => {
        if (!q) return true;
        return [s.name, s.area, s.address, s.description].some((v) => v.toLowerCase().includes(q));
      }).sort((a, b) => Number(b.open) - Number(a.open) || a.distanceKm - b.distanceKm);
    },
    // ---------- cart ----------
    getCart() {
      try {
        const raw = localStorage.getItem(CART_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },
    saveCart(lines) {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    },
    cartCount(shopId) {
      return this.getCart().filter((l) => shopId ? l.shopId === shopId : true).reduce((s, l) => s + l.qty, 0);
    },
    cartTotal(shopId) {
      return this.getCart().filter((l) => shopId ? l.shopId === shopId : true).reduce((s, l) => s + l.unitPrice * l.qty, 0);
    },
    addToCart({ shopId, product, sizeName, qty }) {
      if (!product?.available) throw new Error("This item is out of stock.");
      const shop = this.shop(shopId);
      if (!shop?.open) throw new Error("This shop is closed.");
      const safeQty = Math.min(99, Math.max(1, Number(qty) || 1));
      const hasSizes = product.sizes?.length > 0;
      const orderable = this.orderableSizes(product);
      if (!orderable.length) throw new Error("No available sizes for this item.");
      const size = hasSizes ? sizeName && this.sizeAvailable(product, sizeName) ? sizeName : orderable[0].name : "";
      if (hasSizes && sizeName && !this.sizeAvailable(product, sizeName)) {
        throw new Error(`${sizeName} is unavailable.`);
      }
      const unitPrice = hasSizes ? product.sizes.find((s) => s.name === size)?.price ?? orderable[0].price : product.price ?? 0;
      const lines = this.getCart();
      const existing = lines.find(
        (l) => l.shopId === shopId && l.productId === product.id && (l.size || "") === (size || "")
      );
      if (existing) existing.qty = Math.min(99, existing.qty + safeQty);
      else {
        lines.push({
          id: `c-${Math.random().toString(36).slice(2, 9)}`,
          shopId,
          productId: product.id,
          name: product.name,
          image: product.image,
          size,
          unitPrice,
          qty: safeQty
        });
      }
      this.saveCart(lines);
      return existing || lines[lines.length - 1];
    },
    // ---------- owner accounts / session ----------
    getStoreAccounts() {
      try {
        const raw = localStorage.getItem(STORE_ACCOUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_) {
        return {};
      }
    },
    saveStoreAccounts(accounts) {
      localStorage.setItem(STORE_ACCOUNTS_KEY, JSON.stringify(accounts));
    },
    normalizeStoreId(storeId) {
      return String(storeId || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    },
    getStoreAccount(storeId) {
      const id = this.normalizeStoreId(storeId);
      return this.getStoreAccounts()[id] || null;
    },
    getAccountByShopId(shopId) {
      return Object.values(this.getStoreAccounts()).find((a) => a.shopId === shopId) || null;
    },
    updateOwnerContact(shopId, { lastName, firstName, mi = "", phone = "" } = {}) {
      const account = this.getAccountByShopId(shopId);
      if (!account) throw new Error("No partner account linked to this shop.");
      const last = String(lastName || "").trim();
      const first = String(firstName || "").trim();
      if (!last) throw new Error("Enter last name.");
      if (!first) throw new Error("Enter first name.");
      let middle = String(mi || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
      if (middle) middle = `${middle}.`;
      const phoneClean = String(phone || "").trim().replace(/\s+/g, "");
      if (!phoneClean || phoneClean.replace(/\D/g, "").length < 10) {
        throw new Error("Enter a valid contact number.");
      }
      const accounts = this.getStoreAccounts();
      const ownerName = this.formatOwnerName({ lastName: last, firstName: first, mi: middle });
      accounts[account.storeId] = {
        ...account,
        ownerLastName: last,
        ownerFirstName: first,
        ownerMi: middle,
        ownerName,
        phone: phoneClean
      };
      this.saveStoreAccounts(accounts);
      return accounts[account.storeId];
    },
    /** Crop a loaded image (HTMLImageElement or data URL) to a square JPEG */
    cropImageToSquare(source, { size = 720, quality = 0.85 } = {}) {
      return new Promise((resolve2, reject) => {
        const draw2 = (img) => {
          try {
            const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
            const sx = ((img.naturalWidth || img.width) - side) / 2;
            const sy = ((img.naturalHeight || img.height) - side) / 2;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
            resolve2(canvas.toDataURL("image/jpeg", quality));
          } catch (err) {
            reject(err);
          }
        };
        if (typeof source === "string") {
          const img = new Image();
          img.onload = () => draw2(img);
          img.onerror = () => reject(new Error("Invalid image."));
          img.src = source;
          return;
        }
        if (source instanceof HTMLImageElement) {
          if (source.complete) draw2(source);
          else {
            source.onload = () => draw2(source);
            source.onerror = () => reject(new Error("Invalid image."));
          }
          return;
        }
        reject(new Error("Invalid image source."));
      });
    },
    /** Interactive-friendly crop: source image + crop rect in image pixels */
    cropImageRect(sourceDataUrl, { x, y, w, h }, { size = 720, quality = 0.85, fill: fill2 = "" } = {}) {
      return new Promise((resolve2, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            if (fill2) {
              ctx.fillStyle = fill2;
              ctx.fillRect(0, 0, size, size);
            }
            ctx.drawImage(img, x, y, w, h, 0, 0, size, size);
            resolve2(canvas.toDataURL("image/jpeg", quality));
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Invalid image."));
        img.src = sourceDataUrl;
      });
    },
    formatOwnerName({ lastName, firstName, mi = "" } = {}) {
      const last = String(lastName || "").trim();
      const first = String(firstName || "").trim();
      let middle = String(mi || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
      if (middle) middle = `${middle}.`;
      if (!last || !first) return "";
      return middle ? `${last}, ${first} ${middle}` : `${last}, ${first}`;
    },
    registerStore({
      storeId,
      password,
      shopName,
      area = "",
      address = "",
      openTime = "07:00",
      closeTime = "21:00",
      lat = null,
      lng = null,
      logo = "",
      lastName = "",
      firstName = "",
      mi = "",
      phone = "",
      ownedConfirmed = false,
      termsAccepted = false
    }) {
      const id = this.normalizeStoreId(storeId);
      if (id.length < 3) throw new Error("Store ID must be at least 3 characters.");
      if (!String(password || "").trim() || String(password).trim().length < 4) {
        throw new Error("Password must be at least 4 characters.");
      }
      const last = String(lastName || "").trim();
      const first = String(firstName || "").trim();
      if (!last) throw new Error("Enter your last name.");
      if (!first) throw new Error("Enter your first name.");
      let middle = String(mi || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
      if (middle) middle = `${middle}.`;
      const ownerName = this.formatOwnerName({ lastName: last, firstName: first, mi: middle });
      const phoneClean = String(phone || "").trim().replace(/\s+/g, "");
      if (!phoneClean || phoneClean.replace(/\D/g, "").length < 10) {
        throw new Error("Enter a valid contact number.");
      }
      if (!ownedConfirmed) throw new Error("Confirm that you own or manage this shop.");
      if (!termsAccepted) throw new Error("Please agree to the Terms & Privacy.");
      const name = String(shopName || "").trim();
      if (!name) throw new Error("Enter your shop name.");
      const areaClean = String(area || "").trim();
      if (!areaClean) throw new Error("Enter your area (e.g. Central, Dahican).");
      const addressClean = String(address || "").trim();
      if (!addressClean) throw new Error("Enter your shop address.");
      const openClean = String(openTime || "07:00").trim() || "07:00";
      const closeClean = String(closeTime || "21:00").trim() || "21:00";
      const latN = Number(lat);
      const lngN = Number(lng);
      if (!Number.isFinite(latN) || !Number.isFinite(lngN)) {
        throw new Error("Pin your shop on the map.");
      }
      if (latN < -90 || latN > 90 || lngN < -180 || lngN > 180) {
        throw new Error("Map pin looks invalid. Tap the map again.");
      }
      const accounts = this.getStoreAccounts();
      if (accounts[id]) throw new Error("Store ID is already taken.");
      const shopId = `s-${id.toLowerCase()}`;
      if (this.shop(shopId)) throw new Error("Store ID is already linked to a shop.");
      const shop = {
        id: shopId,
        name,
        area: areaClean,
        address: addressClean,
        description: "",
        // Placeholder cover until the partner uploads their own photo in Settings.
        image: "/no-photo.svg",
        coverPlaceholder: true,
        open: false,
        openTime: openClean,
        closeTime: closeClean,
        rating: 5,
        distanceKm: 1,
        lat: latN,
        lng: lngN,
        logo: String(logo || ""),
        payments: { cash: true, card: false, ewallet: false, wallets: [] },
        // Category shells only — no starter products. Partner adds drinks in Menu.
        categories: [
          { id: "hot-coffee", name: "Hot Coffee" },
          { id: "iced-coffee", name: "Iced Coffee" },
          { id: "non-coffee", name: "Non-Coffee" },
          { id: "pastry", name: "Pastries" }
        ]
      };
      const patch = this.getStorePatch();
      patch.shops[shopId] = shop;
      if (!this.data.shops.find((s) => s.id === shopId)) this.data.shops.push(shop);
      else {
        const idx = this.data.shops.findIndex((s) => s.id === shopId);
        this.data.shops[idx] = { ...this.data.shops[idx], ...shop };
      }
      this.saveStorePatch(patch);
      accounts[id] = {
        storeId: id,
        password: String(password).trim(),
        shopId,
        shopName: name,
        area: areaClean,
        address: addressClean,
        ownerLastName: last,
        ownerFirstName: first,
        ownerMi: middle,
        ownerName,
        phone: phoneClean,
        ownedConfirmed: true,
        termsAcceptedAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "pending",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      this.saveStoreAccounts(accounts);
      this.clearOwnerSession();
      return accounts[id];
    },
    accountStatus(account) {
      if (!account) return "missing";
      if (account.isDemo) return "approved";
      return account.status || "approved";
    },
    isShopApprovedForCustomers(shopId) {
      const accounts = Object.values(this.getStoreAccounts());
      const acc = accounts.find((a) => a.shopId === shopId);
      if (!acc) return true;
      return this.accountStatus(acc) === "approved";
    },
    listStoreAccounts() {
      return Object.values(this.getStoreAccounts()).sort(
        (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );
    },
    pendingStoreAccounts() {
      return this.listStoreAccounts().filter((a) => this.accountStatus(a) === "pending");
    },
    setStoreAccountStatus(storeId, status) {
      const id = this.normalizeStoreId(storeId);
      const accounts = this.getStoreAccounts();
      const account = accounts[id];
      if (!account) throw new Error("Store ID not found.");
      if (!["pending", "approved", "rejected"].includes(status)) {
        throw new Error("Invalid status.");
      }
      accounts[id] = {
        ...account,
        status,
        reviewedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      this.saveStoreAccounts(accounts);
      if (status === "rejected" && account.shopId) {
        this.persistShop(account.shopId, { open: false });
      }
      return accounts[id];
    },
    approveStore(storeId) {
      const acc = this.setStoreAccountStatus(storeId, "approved");
      this.logAdminActivity({
        type: "approved",
        text: `Approved ${acc.shopName || acc.storeId}`,
        storeId: acc.storeId,
        shopId: acc.shopId
      });
      return acc;
    },
    rejectStore(storeId, reason = "") {
      const acc = this.setStoreAccountStatus(storeId, "rejected");
      const accounts = this.getStoreAccounts();
      if (accounts[acc.storeId]) {
        accounts[acc.storeId] = {
          ...accounts[acc.storeId],
          rejectReason: String(reason || "").trim().slice(0, 200)
        };
        this.saveStoreAccounts(accounts);
      }
      this.logAdminActivity({
        type: "rejected",
        text: `Rejected ${acc.shopName || acc.storeId}${reason ? ` \u2014 ${reason}` : ""}`,
        storeId: acc.storeId,
        shopId: acc.shopId
      });
      return this.getStoreAccount(acc.storeId);
    },
    setStorePassword(storeId, password) {
      const id = this.normalizeStoreId(storeId);
      const accounts = this.getStoreAccounts();
      const account = accounts[id];
      if (!account) throw new Error("Store ID not found.");
      const pw = String(password || "").trim();
      if (pw.length < 4) throw new Error("Password must be at least 4 characters.");
      accounts[id] = { ...account, password: pw };
      this.saveStoreAccounts(accounts);
      this.logAdminActivity({
        type: "password",
        text: `Password updated for ${account.shopName || id}`,
        storeId: id,
        shopId: account.shopId
      });
      return accounts[id];
    },
    /** Partner changes their own password (needs current password). */
    changeStorePassword(shopId, { currentPassword = "", newPassword = "", confirmPassword = "" } = {}) {
      const account = this.getAccountByShopId(shopId);
      if (!account) throw new Error("No partner account linked to this shop.");
      if (account.isDemo) throw new Error("The shared demo account password can\u2019t be changed.");
      if (account.password !== String(currentPassword || "").trim()) {
        throw new Error("Current password is incorrect.");
      }
      const next = String(newPassword || "").trim();
      if (next.length < 4) throw new Error("New password must be at least 4 characters.");
      if (next === account.password) throw new Error("Pick a different password.");
      if (next !== String(confirmPassword || "").trim()) throw new Error("New passwords do not match.");
      const accounts = this.getStoreAccounts();
      accounts[account.storeId] = { ...account, password: next, passwordChangedAt: (/* @__PURE__ */ new Date()).toISOString() };
      this.saveStoreAccounts(accounts);
      return accounts[account.storeId];
    },
    loginStore({ storeId, password, force = false }) {
      const id = this.normalizeStoreId(storeId);
      const account = this.getStoreAccount(id);
      if (!account) throw new Error("Store ID not found.");
      if (account.password !== String(password || "").trim()) {
        throw new Error("Incorrect password.");
      }
      if (!this.shop(account.shopId)) {
        throw new Error("Shop data missing for this Store ID.");
      }
      const status = this.accountStatus(account);
      if (status === "pending") {
        const err = new Error("Waiting for admin approval.");
        err.code = "PENDING";
        err.storeId = id;
        throw err;
      }
      if (status === "rejected") {
        throw new Error("This shop was not approved. Contact admin.");
      }
      const current = this.getSession();
      if (!force && current && current.deviceId !== this.deviceId()) {
        const busy = new Error("Already signed in on another device. Log out there first.");
        busy.code = "DEVICE_BUSY";
        busy.storeId = id;
        throw busy;
      }
      this.saveSession({ storeId: id, shopId: account.shopId, deviceId: this.deviceId(), lastActive: Date.now() });
      this.setOwnerShopId(account.shopId);
      return account;
    },
    getOwnerShopId() {
      return localStorage.getItem(OWNER_KEY) || "";
    },
    setOwnerShopId(shopId) {
      localStorage.setItem(OWNER_KEY, shopId);
    },
    /** Stable id for this device/browser. Survives closing tabs and restarting the browser. */
    deviceId() {
      let id = localStorage.getItem(DEVICE_KEY2);
      if (!id) {
        id = `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(DEVICE_KEY2, id);
      }
      return id;
    },
    getSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (!parsed || typeof parsed !== "object") return null;
        if (!parsed.deviceId) parsed.deviceId = this.deviceId();
        return parsed;
      } catch (_) {
        return null;
      }
    },
    saveSession(session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    },
    /** A session lasts until the Partner logs out (or another device takes over). */
    isSessionActive(session) {
      return !!session;
    },
    /** True when this device is already signed in as a Partner (approved shop). */
    isOwnerSignedIn() {
      if (Sync.role() !== "partner") return false;
      const id = this.getOwnerShopId();
      const session = this.getSession();
      if (!id || !session || session.deviceId !== this.deviceId() || session.shopId !== id) return false;
      if (!this.shop(id)) return false;
      const account = this.listStoreAccounts().find((a) => a.shopId === id);
      return !account || this.accountStatus(account) === "approved";
    },
    /** Keeps the signed-in session alive while the Partner is using it */
    touchSession() {
      const session = this.getSession();
      if (!session || session.deviceId !== this.deviceId()) return;
      this.saveSession({ ...session, lastActive: Date.now() });
    },
    clearOwnerSession() {
      localStorage.removeItem(OWNER_KEY);
      localStorage.removeItem(SESSION_KEY);
      if (Sync.role() === "partner") Sync.logout();
    },
    /**
     * Partner login. The server checks the password and the one-device rule, then
     * the local session is saved on this device. Throws with .code PENDING / DEVICE_BUSY.
     */
    async loginStoreRemote({ storeId, password, force = false }) {
      await Sync.login({ storeId, password, force });
      return this.loginStore({ storeId, password, force: true });
    },
    async loginAdminRemote({ user, password }) {
      await Sync.adminLogin({ user, password });
      return this.loginAdmin({ user, password });
    },
    /** Another device took over this store (or the server forgot the session). */
    watchSessionLoss() {
      if (this._watching) return;
      this._watching = true;
      window.addEventListener("kapeta:kicked", (e) => {
        const role = e.detail?.role;
        if (role === "partner") location.href = this.ownerUrl("login?busy=1");
        else if (role === "admin") location.href = "/admin/login";
      });
    },
    ownerUrl(path = "") {
      const clean = String(path || "").replace(/^\//, "");
      return !clean || clean === "index" ? "/owner" : `/owner/${clean}`;
    },
    requireOwner() {
      this.watchSessionLoss();
      if (Sync.role() !== "partner") {
        localStorage.removeItem(OWNER_KEY);
        localStorage.removeItem(SESSION_KEY);
        location.href = this.ownerUrl("login");
        return null;
      }
      const id = this.getOwnerShopId();
      const session = this.getSession();
      if (session && session.deviceId !== this.deviceId()) {
        location.href = this.ownerUrl("login?busy=1");
        return null;
      }
      if (!id || !this.shop(id) || !session) {
        location.href = this.ownerUrl("login");
        return null;
      }
      this.touchSession();
      const account = this.listStoreAccounts().find((a) => a.shopId === id);
      if (account) {
        const status = this.accountStatus(account);
        if (status === "pending") {
          this.clearOwnerSession();
          location.href = this.ownerUrl(`pending?id=${encodeURIComponent(account.storeId)}`);
          return null;
        }
        if (status === "rejected") {
          this.clearOwnerSession();
          location.href = this.ownerUrl("login");
          return null;
        }
      }
      return this.shop(id);
    },
    // —— Admin (credentials live on the server / .env) ——
    ADMIN_KEY: "kapeta-admin-session",
    ADMIN_USER: "KIRT_ADMIN",
    isAdminLoggedIn() {
      return localStorage.getItem(this.ADMIN_KEY) === "1" && Sync.role() === "admin";
    },
    /** Alias used by some pages. */
    isAdminSignedIn() {
      return this.isAdminLoggedIn();
    },
    loginAdmin({ user, password }) {
      // Sync.adminLogin already validated against the server — only mark local session.
      const u = String(user || "").trim();
      const p = String(password || "").trim();
      if (!u || !p) {
        throw new Error("Incorrect admin login.");
      }
      localStorage.setItem(this.ADMIN_KEY, "1");
      if (u) this.ADMIN_USER = u.toUpperCase();
      return true;
    },
    logoutAdmin() {
      localStorage.removeItem(this.ADMIN_KEY);
      if (Sync.role() === "admin") Sync.logout();
    },
    requireAdmin() {
      this.watchSessionLoss();
      if (!this.isAdminLoggedIn() || Sync.role() !== "admin") {
        localStorage.removeItem(this.ADMIN_KEY);
        location.href = "/admin/login";
        return false;
      }
      return true;
    },
    adminUrl(path = "") {
      const clean = String(path || "").replace(/^\//, "");
      return !clean || clean === "index" ? "/admin" : `/admin/${clean}`;
    },
    // —— Admin activity log ——
    ACTIVITY_KEY: "kapeta-admin-activity",
    getAdminActivity() {
      try {
        const raw = localStorage.getItem(this.ACTIVITY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },
    logAdminActivity({ type = "note", text = "", storeId = "", shopId = "" } = {}) {
      const entry = {
        id: `act-${Date.now().toString(36)}`,
        type,
        text: String(text || "").trim().slice(0, 240),
        storeId: storeId || "",
        shopId: shopId || "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      if (!entry.text) return null;
      const list2 = this.getAdminActivity();
      list2.unshift(entry);
      localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(list2.slice(0, 200)));
      return entry;
    },
    // —— One-way Admin → Store messages (Partner cannot reply) ——
    MESSAGES_KEY: "kapeta-admin-messages",
    getAdminMessages() {
      try {
        const raw = localStorage.getItem(this.MESSAGES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },
    saveAdminMessages(list2) {
      localStorage.setItem(this.MESSAGES_KEY, JSON.stringify(list2));
    },
    sendAdminMessage({ shopId, title = "", body = "" } = {}) {
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      const cleanTitle = String(title || "").trim().slice(0, 80) || "Message from Admin";
      const cleanBody = String(body || "").trim().slice(0, 500);
      if (!cleanBody) throw new Error("Enter a message.");
      const msg = {
        id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        shopId: shop.id,
        shopName: shop.name,
        title: cleanTitle,
        body: cleanBody,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        readAt: null
      };
      const list2 = this.getAdminMessages();
      list2.unshift(msg);
      this.saveAdminMessages(list2);
      this.logAdminActivity({
        type: "message",
        text: `Message to ${shop.name}: ${cleanTitle}`,
        shopId: shop.id
      });
      return msg;
    },
    /** Broadcast same notice to all approved partner shops */
    broadcastAdminMessage({ title = "", body = "" } = {}) {
      const shops = this.data.shops.filter((s) => this.isShopApprovedForCustomers(s.id));
      const sent = [];
      for (const s of shops) {
        sent.push(this.sendAdminMessage({ shopId: s.id, title, body }));
      }
      return sent;
    },
    messagesForShop(shopId) {
      return this.getAdminMessages().filter((m) => m.shopId === shopId);
    },
    unreadMessagesForShop(shopId) {
      return this.messagesForShop(shopId).filter((m) => !m.readAt);
    },
    markMessageRead(messageId) {
      const list2 = this.getAdminMessages().map(
        (m) => m.id === messageId ? { ...m, readAt: m.readAt || (/* @__PURE__ */ new Date()).toISOString() } : m
      );
      this.saveAdminMessages(list2);
      return list2.find((m) => m.id === messageId) || null;
    },
    /** Opening Announcements marks this café's notices as read in one save. */
    markShopMessagesRead(shopId) {
      let changed = false;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const list2 = this.getAdminMessages().map((m) => {
        if (m.shopId !== shopId || m.readAt) return m;
        changed = true;
        return { ...m, readAt: now };
      });
      if (changed) this.saveAdminMessages(list2);
      return changed;
    },
    adminStats() {
      const accounts = this.listStoreAccounts();
      const pending2 = accounts.filter((a) => this.accountStatus(a) === "pending").length;
      const approved = accounts.filter((a) => this.accountStatus(a) === "approved").length;
      const rejected = accounts.filter((a) => this.accountStatus(a) === "rejected").length;
      const live = this.data.shops.filter((s) => this.isShopApprovedForCustomers(s.id)).length;
      const openNow = this.data.shops.filter((s) => this.isShopApprovedForCustomers(s.id) && s.open).length;
      const orders = this.getOrders();
      const activeOrders = orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length;
      const unreadOut = this.getAdminMessages().filter((m) => !m.readAt).length;
      return { pending: pending2, approved, rejected, live, openNow, activeOrders, unreadOut, orderCount: orders.length };
    },
    platformOrders() {
      return [...this.getOrders()].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },
    ordersForShop(shopId) {
      return this.getOrders().filter((o) => o.shopId === shopId);
    },
    /** Sales report from completed orders for a shop */
    salesReport(shopId, range = "today") {
      const startOfDay = (d) => {
        const x = new Date(d);
        x.setHours(0, 0, 0, 0);
        return x.getTime();
      };
      const now = /* @__PURE__ */ new Date();
      const today0 = startOfDay(now);
      const week0 = today0 - 6 * 24 * 60 * 60 * 1e3;
      const completed = this.ordersForShop(shopId).filter((o) => o.status === "completed");
      const inRange2 = completed.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        if (range === "today") return t >= today0;
        if (range === "week") return t >= week0;
        return true;
      });
      const revenue = inRange2.reduce((s, o) => s + (o.subtotal || 0), 0);
      const orderCount = inRange2.length;
      const itemCount = inRange2.reduce((s, o) => s + (o.itemCount || 0), 0);
      const avgTicket = orderCount ? revenue / orderCount : 0;
      const productMap = /* @__PURE__ */ new Map();
      for (const o of inRange2) {
        for (const line of o.lines || []) {
          const key = `${line.name}${line.size ? ` (${line.size})` : ""}`;
          const prev = productMap.get(key) || { name: key, qty: 0, sales: 0 };
          prev.qty += line.qty || 0;
          prev.sales += (line.unitPrice || 0) * (line.qty || 0);
          productMap.set(key, prev);
        }
      }
      const topProducts = [...productMap.values()].sort((a, b) => b.sales - a.sales || b.qty - a.qty).slice(0, 8);
      const payMap = /* @__PURE__ */ new Map();
      for (const o of inRange2) {
        const src = o.payment?.method ? o.payment : o.payChoice;
        const p = src?.method === "gcash" ? { method: "ewallet", provider: "GCash" } : src;
        const label = !p?.method ? "Not recorded" : p.method === "ewallet" ? `E-wallet \xB7 ${p.provider || "Other"}` : p.method === "card" ? "Card" : "Cash";
        const prev = payMap.get(label) || { label, orders: 0, sales: 0 };
        prev.orders += 1;
        prev.sales += o.subtotal || 0;
        payMap.set(label, prev);
      }
      const byPayment = [...payMap.values()].sort((a, b) => b.sales - a.sales);
      const dayKey = (d) => {
        const x = new Date(d);
        return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
      };
      const dayLabel = (key) => {
        const [y, m, d] = key.split("-").map(Number);
        return new Date(y, m - 1, d).toLocaleDateString([], { month: "short", day: "numeric" });
      };
      const dayMap = /* @__PURE__ */ new Map();
      for (const o of inRange2) {
        const key = dayKey(o.createdAt);
        const prev = dayMap.get(key) || { key, label: dayLabel(key), orders: 0, sales: 0 };
        prev.orders += 1;
        prev.sales += o.subtotal || 0;
        dayMap.set(key, prev);
      }
      let byDay = [];
      if (range === "today") {
        const key = dayKey(now);
        byDay = [dayMap.get(key) || { key, label: dayLabel(key), orders: 0, sales: 0 }];
      } else if (range === "week") {
        for (let i2 = 6; i2 >= 0; i2--) {
          const day = new Date(now);
          day.setHours(0, 0, 0, 0);
          day.setDate(day.getDate() - i2);
          const key = dayKey(day);
          byDay.push(dayMap.get(key) || { key, label: dayLabel(key), orders: 0, sales: 0 });
        }
      } else {
        byDay = [...dayMap.values()].sort((a, b) => a.key.localeCompare(b.key));
        if (!byDay.length) byDay = [{ key: dayKey(now), label: dayLabel(dayKey(now)), orders: 0, sales: 0 }];
      }
      return {
        range,
        revenue,
        orderCount,
        itemCount,
        avgTicket,
        topProducts,
        byPayment,
        byDay,
        recent: inRange2.slice(0, 10)
      };
    },
    setCartQty(lineId, qty) {
      let lines = this.getCart();
      const n = Number(qty);
      if (n <= 0) lines = lines.filter((l) => l.id !== lineId);
      else lines = lines.map((l) => l.id === lineId ? { ...l, qty: Math.min(99, n) } : l);
      this.saveCart(lines);
    },
    removeCartLine(lineId) {
      this.saveCart(this.getCart().filter((l) => l.id !== lineId));
    },
    clearCart() {
      this.saveCart([]);
    },
    cartByShop() {
      const groups = /* @__PURE__ */ new Map();
      for (const line of this.getCart()) {
        if (!groups.has(line.shopId)) groups.set(line.shopId, []);
        groups.get(line.shopId).push(line);
      }
      return [...groups.entries()].map(([shopId, lines]) => ({
        shop: this.shop(shopId),
        lines,
        subtotal: lines.reduce((s, l) => s + l.unitPrice * l.qty, 0)
      }));
    },
    clearShopFromCart(shopId) {
      this.saveCart(this.getCart().filter((l) => l.shopId !== shopId));
    },
    // ---------- orders ----------
    getOrders() {
      try {
        const raw = localStorage.getItem(ORDERS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },
    saveOrders(orders) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    },
    order(id) {
      return this.getOrders().find((o) => o.id === id) || null;
    },
    readOrderId() {
      const q = new URLSearchParams(location.search).get("id");
      if (q) {
        sessionStorage.setItem(ORDER_KEY, q);
        return q;
      }
      return sessionStorage.getItem(ORDER_KEY) || "";
    },
    openOrder(id) {
      sessionStorage.setItem(ORDER_KEY, id);
      location.href = `order?id=${encodeURIComponent(id)}`;
    },
    activeOrderCount() {
      return this.getOrders().filter((o) => !["completed", "cancelled"].includes(o.status)).length;
    },
    statusLabel(status) {
      return ORDER_STATUSES.find((s) => s.id === status)?.label || status;
    },
    nearbyOpenShops(excludeId = "", limit = 3) {
      return this.sortedShops({ openOnly: true }).filter((s) => s.id !== excludeId).slice(0, limit);
    },
    emptyStateHtml({ title, text, showSuggestions = true, ctaLabel = "Explore caf\xE9s", ctaHref = "home" } = {}) {
      const open = showSuggestions ? this.nearbyOpenShops("", 3) : [];
      return `
      <div class="empty-panel">
        <div class="empty-icon" aria-hidden="true">${Icons.ticket}</div>
        <p class="font-bold" style="margin:0;color:var(--ink)">${title}</p>
        <p class="muted text-sm">${text}</p>
        ${open.length ? `
          <p class="text-sm" style="font-weight:700;margin:1rem 0 .55rem;color:var(--ink)">Open nearby</p>
          <div class="suggest-list">
            ${open.map((s) => `
              <button type="button" class="suggest-row" data-open-shop="${s.id}">
                <img src="${s.image}" alt="" />
                <span>
                  <strong>${s.name}</strong>
                  <span class="muted text-sm">${s.distanceKm} km \xB7 ${s.area}</span>
                </span>
              </button>
            `).join("")}
          </div>
        ` : ""}
        <a class="btn btn-primary mt-3" href="${ctaHref}">${ctaLabel}</a>
      </div>`;
    },
    closedSuggestHtml(shop) {
      const open = this.nearbyOpenShops(shop?.id, 3);
      return `
      <p class="muted text-sm" style="margin:0 0 .85rem">
        <strong>${shop.name}</strong> is closed. Usually opens at ${this.time12(shop.openTime)}.
      </p>
      ${open.length ? `
        <p class="text-sm" style="font-weight:700;margin:0 0 .55rem;color:var(--ink)">Open nearby instead</p>
        <div class="suggest-list" style="margin-bottom:.85rem">
          ${open.map((s) => `
            <button type="button" class="suggest-row" data-open-shop="${s.id}">
              <img src="${s.image}" alt="" />
              <span>
                <strong>${s.name}</strong>
                <span class="muted text-sm">${s.distanceKm} km \xB7 opens ${this.time12(s.openTime)}</span>
              </span>
            </button>
          `).join("")}
        </div>
      ` : `<p class="muted text-sm">No other open shops right now. Please check back later.</p>`}
    `;
    },
    /** 4-char pickup code, unique among this store's active orders */
    _pickupCode(shopId = "") {
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const taken = new Set(
        this.getOrders().filter((o) => o.shopId === shopId && ACTIVE_ORDER_STATUSES.includes(o.status)).map((o) => o.code)
      );
      let code = "";
      do {
        code = "";
        for (let i2 = 0; i2 < 4; i2++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
      } while (taken.has(code));
      return code;
    },
    /** When an unpaid order cancels itself (20 minutes after it was placed). */
    orderExpiresAt(order) {
      if (!order) return 0;
      if (order.expiresAt) return new Date(order.expiresAt).getTime();
      return new Date(order.createdAt).getTime() + QR_VALID_MS;
    },
    /** The customer can cancel until the café has confirmed the payment (the order is still Placed). */
    canCancel(order) {
      return !!order && order.status === "placed";
    },
    qrRemainingMs(order) {
      return Math.max(0, this.orderExpiresAt(order) - Date.now());
    },
    formatCountdown(ms) {
      const total = Math.ceil(ms / 1e3);
      const m = Math.floor(total / 60);
      const s = total % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    },
    // ---------- payment: at the counter (Cash / Card) or by e-wallet with a screenshot the café checks ----------
    /** { method, provider, status } where status is unpaid | review | paid | rejected */
    orderPayment(order) {
      const p = order?.payment;
      if (p?.status) return p;
      if (p?.method) return { ...p, status: "paid" };
      const c = order?.payChoice;
      const open = order?.status === "placed";
      if (c?.method) return { method: c.method, provider: c.provider || "", status: open ? "unpaid" : "paid" };
      return { method: "", provider: "", status: open ? "unpaid" : "paid" };
    },
    /** True while the café still has to confirm the payment before it can prepare. */
    awaitingPayment(order) {
      return !!order && order.status === "placed" && this.orderPayment(order).status !== "paid";
    },
    /** Customer: send the e-wallet receipt screenshot for the café to check. */
    submitPaymentProof(orderId, { image, ref = "" } = {}) {
      const order = this.order(orderId);
      if (!order) throw new Error("Order not found.");
      const pay = this.orderPayment(order);
      if (order.status !== "placed" || pay.method !== "ewallet" || !["unpaid", "rejected"].includes(pay.status)) {
        throw new Error("This order does not need a screenshot right now.");
      }
      if (!image) throw new Error("Choose the screenshot of your receipt.");
      const at = (/* @__PURE__ */ new Date()).toISOString();
      const cleanRef = String(ref || "").trim().slice(0, 40);
      this.saveOrders(
        this.getOrders().map(
          (o) => o.id === orderId ? { ...o, proof: image, proofRef: cleanRef, payment: { ...pay, status: "review", proof: image, proofAt: at, ref: cleanRef, rejectReason: "" }, expiresAt: null } : o
        )
      );
      return this.order(orderId);
    },
    /** Café: the payment is in (cash or card at the counter, or the screenshot checks out). Starts Preparing. */
    confirmPayment(orderId) {
      const order = this.order(orderId);
      if (!order) throw new Error("Order not found.");
      if (order.status !== "placed") throw new Error("This order is not waiting for payment.");
      const pay = this.orderPayment(order);
      const at = (/* @__PURE__ */ new Date()).toISOString();
      this.saveOrders(
        this.getOrders().map(
          (o) => o.id === orderId ? { ...o, status: "preparing", payment: { ...pay, status: "paid", receivedAt: at, rejectReason: "" }, expiresAt: null } : o
        )
      );
      return this.order(orderId);
    },
    /** Café: the screenshot does not match. The customer sees why and can send another within 20 minutes. */
    rejectPayment(orderId, reason) {
      const order = this.order(orderId);
      if (!order) throw new Error("Order not found.");
      const pay = this.orderPayment(order);
      if (order.status !== "placed" || pay.status !== "review") throw new Error("There is no screenshot to turn down.");
      const text = String(reason || "").trim().slice(0, 120);
      if (!text) throw new Error("Choose a reason.");
      const at = (/* @__PURE__ */ new Date()).toISOString();
      this.saveOrders(
        this.getOrders().map(
          (o) => o.id === orderId ? { ...o, payment: { ...pay, status: "rejected", rejectReason: text, rejectedAt: at }, expiresAt: new Date(Date.now() + QR_VALID_MS).toISOString() } : o
        )
      );
      return this.order(orderId);
    },
    paymentRejectReasons: ["Amount is not correct", "Screenshot is not clear", "Payment not received", "Wrong e-wallet", "Others"],
    /** True for common photo types (incl. HEIC by name when MIME empty). */
    isImageFile(file) {
      if (!file) return false;
      const name = String(file.name || "").toLowerCase();
      const type = String(file.type || "").toLowerCase();
      if (type.startsWith("image/")) return true;
      if (/heic|heif|avif/.test(type)) return true;
      return /\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i.test(name);
    },
    /**
     * Read image from gallery → compressed JPEG data URL.
     * Accepts JPG/PNG/WebP/GIF/BMP/AVIF. HEIC often fails in browser — clear error then.
     */
    readImageFile(file, maxSize = 900) {
      return new Promise((resolve2, reject) => {
        if (!this.isImageFile(file)) {
          reject(new Error("Please pick a photo from your gallery."));
          return;
        }
        const name = String(file.name || "").toLowerCase();
        const type = String(file.type || "").toLowerCase();
        const maybeHeic = /heic|heif/.test(type) || /\.hei[cf]$/i.test(name);
        const finishFromImg = (img) => {
          const scale = Math.min(1, maxSize / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
          const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
          const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve2(canvas.toDataURL("image/jpeg", 0.82));
        };
        const failDecode = () => {
          reject(new Error(
            maybeHeic ? "That photo format didn\u2019t work. Try another photo from your gallery." : "Couldn\u2019t open that photo. Try another one."
          ));
        };
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read image."));
        reader.onload = () => {
          const img = new Image();
          img.onload = () => finishFromImg(img);
          img.onerror = failDecode;
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    },
    /** Kilometres between two points (1 decimal), or null when a point is missing. */
    kmBetween(aLat, aLng, bLat, bLng) {
      const v = [aLat, aLng, bLat, bLng].map((x) => x === "" || x == null ? NaN : Number(x));
      if (v.some((x) => !Number.isFinite(x))) return null;
      const rad = (x) => x * Math.PI / 180;
      const h = Math.sin(rad(v[2] - v[0]) / 2) ** 2 + Math.cos(rad(v[0])) * Math.cos(rad(v[2])) * Math.sin(rad(v[3] - v[1]) / 2) ** 2;
      return Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10;
    },
    /** Place an order for one café. Needs a signed-in customer; the name comes from their profile. */
    placeOrderForShop(shopId, { note = "", method = "cash", provider = "" } = {}) {
      const me = this.customer();
      if (!this.isCustomerIn() || !me) throw new Error("Please log in to place an order.");
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      if (!shop.open) throw new Error("This shop is closed.");
      const lines = this.getCart().filter((l) => l.shopId === shopId);
      if (!lines.length) throw new Error("No items from this shop in your cart.");
      const accepted = this.shopPayments(shop);
      const okMethod = method === "cash" ? accepted.cash : method === "card" ? accepted.card : method === "ewallet" ? accepted.ewallet : false;
      if (!okMethod) throw new Error("This caf\xE9 does not accept that payment.");
      if (method === "ewallet" && !accepted.wallets.includes(provider)) throw new Error("Pick the e-wallet you will use.");
      const payProvider = method === "ewallet" ? provider : "";
      const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
      const id = this.makeOrderId();
      const code = this._pickupCode(shop.id);
      const customerName = this.customerFullName(me);
      const createdAt = /* @__PURE__ */ new Date();
      const expiresAt = new Date(createdAt.getTime() + QR_VALID_MS);
      const order = {
        id,
        code,
        shopId: shop.id,
        shopName: shop.name,
        shopArea: shop.area || "",
        customerId: me.id,
        customerName,
        cust: {
          name: customerName,
          photo: me.photo || "",
          phone: me.phone || "",
          area: me.area || "",
          distanceKm: this.kmBetween(me.lat, me.lng, shop.lat, shop.lng),
          loc: me.locSource || ""
        },
        note: String(note || "").trim().slice(0, 160),
        lines: lines.map((l) => ({
          productId: l.productId,
          name: l.name,
          image: l.image,
          size: l.size || "",
          unitPrice: l.unitPrice,
          qty: l.qty
        })),
        itemCount: lines.reduce((s, l) => s + l.qty, 0),
        subtotal,
        status: "placed",
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        payChoice: { method, provider: payProvider },
        payment: { method, provider: payProvider, amountDue: subtotal, status: "unpaid" }
      };
      const orders = this.getOrders();
      orders.unshift(order);
      this.saveOrders(orders);
      this.clearShopFromCart(shopId);
      return order;
    },
    // ---------- the signed-in customer (profile lives on the server, mirrored here) ----------
    customer() {
      try {
        const all = JSON.parse(localStorage.getItem("kapeta-customers") || "{}") || {};
        return Object.values(all)[0] || null;
      } catch (_) {
        return null;
      }
    },
    isCustomerIn() {
      return Sync.role() === "customer";
    },
    customerFullName(c) {
      if (!c) return "";
      return [c.firstName, c.mi ? `${c.mi}.` : "", c.lastName].filter(Boolean).join(" ");
    },
    /** Save profile changes. They sync to the server like any other edit. */
    updateCustomer(patch) {
      const me = this.customer();
      if (!me) throw new Error("Please log in.");
      localStorage.setItem("kapeta-customers", JSON.stringify({ [me.id]: { ...me, ...patch } }));
      if (patch.lat !== void 0) this.applyCustomerDistance();
      return this.customer();
    },
    /**
     * Walk-in / cashier order (Counter).
     * The café must be Open: walk-ins and app orders share one line, and the line only exists while open.
     * Paid at the counter, so it starts as Preparing. The server gives it the next queue number.
     */
    async placeWalkIn({ shopId, customerName = "Walk-in", note = "", lines = [], payment = null } = {}) {
      const shop = this.shop(shopId);
      if (!shop) throw new Error("Shop not found.");
      if (!shop.open) throw new Error("Open the caf\xE9 first to add a walk-in.");
      const cleanLines = (lines || []).filter((l) => l && l.qty > 0 && l.unitPrice >= 0);
      if (!cleanLines.length) throw new Error("Add at least one item.");
      const subtotal = cleanLines.reduce((s, l) => s + Number(l.unitPrice) * Number(l.qty), 0);
      this.normalizePayment(payment, subtotal);
      return Sync.walkin({
        customerName: String(customerName || "Walk-in").trim().slice(0, 40) || "Walk-in",
        note: String(note || "").trim().slice(0, 160),
        shopName: shop.name,
        shopArea: shop.area || "",
        payment: { method: payment.method, received: payment.received, provider: payment.provider },
        lines: cleanLines.map((l) => ({
          productId: l.productId || "",
          name: l.name,
          image: l.image || "",
          size: l.size || "",
          unitPrice: Number(l.unitPrice),
          qty: Number(l.qty)
        }))
      });
    },
    /**
     * The number to call for an order: its place in the café's line (same for app orders and walk-ins).
     * Older walk-ins have a "wait number" instead. Returns 0 when there is none yet (not paid).
     */
    queueNo(order) {
      return Number(order?.orderNo) || Number(order?.waitNo) || 0;
    },
    /** Sort orders by queue number (the next one to call first); orders without a number go last, oldest first. */
    byQueue(a, b) {
      const na = this.queueNo(a) || Infinity;
      const nb = this.queueNo(b) || Infinity;
      if (na !== nb) return na < nb ? -1 : 1;
      return String(a.createdAt).localeCompare(String(b.createdAt));
    },
    /** Random order ID — no prefix, unique across all orders */
    makeOrderId() {
      const taken = new Set(this.getOrders().map((o) => o.id));
      let id = "";
      do {
        id = "";
        const bytes = new Uint32Array(10);
        crypto.getRandomValues(bytes);
        for (const b of bytes) id += ID_ALPHABET[b % ID_ALPHABET.length];
      } while (taken.has(id));
      return id;
    },
    /** Demo seed orders (Partner sample data) — never real customer orders */
    isDemoOrder(order) {
      if (!order) return false;
      return order.isDemo === true || /^DEMO-/.test(String(order.id || "")) || String(order.id || "").startsWith("KT-DEMO-");
    },
    /** Walk-in payment check. Cash must cover the total; e-wallet needs a provider. */
    normalizePayment(payment, subtotal) {
      const total = Math.round(Number(subtotal) || 0);
      const method = payment?.method;
      if (method === "cash") {
        const received = Math.round(Number(payment.received) || 0);
        if (!received) throw new Error("Enter the amount received.");
        if (received < total) throw new Error(`Short by ${this.peso(total - received)}.`);
        return { method: "cash", amountDue: total, received, change: received - total };
      }
      if (method === "card") {
        return { method: "card", amountDue: total, received: total, change: 0 };
      }
      if (method === "ewallet") {
        const provider = String(payment.provider || "").trim().slice(0, 30);
        if (!provider) throw new Error("Pick the e-wallet.");
        return { method: "ewallet", amountDue: total, received: total, change: 0, provider };
      }
      throw new Error("Choose Cash, Card or E-wallet.");
    },
    // ---------- Partner password recovery (number → Admin approves) ----------
    getRecoveryRequests() {
      try {
        const raw = localStorage.getItem(RECOVERY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },
    saveRecoveryRequests(list2) {
      localStorage.setItem(RECOVERY_KEY, JSON.stringify(list2));
    },
    /** pending | approved | used | expired */
    recoveryState(req) {
      if (!req) return "missing";
      if (req.status === "pending" || req.status === "approved") {
        if (Date.now() >= new Date(req.expiresAt).getTime()) return "expired";
      }
      return req.status;
    },
    /** Show as "48 27" */
    formatRecoveryNumber(number) {
      const n = String(number || "");
      return n.length === 4 ? `${n.slice(0, 2)} ${n.slice(2)}` : n;
    },
    createRecoveryRequest(storeId) {
      const id = this.normalizeStoreId(storeId);
      const account = this.getStoreAccount(id);
      if (!account) throw new Error("Store ID not found.");
      if (account.isDemo) throw new Error("The shared demo account has no recovery. Use the password shown on the login page.");
      const now = Date.now();
      const list2 = this.getRecoveryRequests().filter(
        (r) => r.storeId !== id && ["pending", "approved"].includes(this.recoveryState(r))
      );
      const taken = new Set(list2.map((r) => r.number));
      let number = "";
      do {
        number = String(Math.floor(Math.random() * 1e4)).padStart(4, "0");
      } while (taken.has(number));
      const req = {
        id: `rec-${now.toString(36)}-${number}`,
        storeId: id,
        shopId: account.shopId,
        number,
        status: "pending",
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + RECOVERY_TTL_MS).toISOString()
      };
      list2.unshift(req);
      this.saveRecoveryRequests(list2);
      return req;
    },
    getRecoveryRequest(reqId) {
      const req = this.getRecoveryRequests().find((r) => r.id === reqId);
      if (!req) return null;
      return { ...req, state: this.recoveryState(req) };
    },
    /** Requests the Admin can still act on (pending, not expired) */
    listPendingRecoveries() {
      return this.getRecoveryRequests().filter((r) => this.recoveryState(r) === "pending").sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },
    /** Admin approves the number shown by the Partner. Admin never sees the password. */
    approveRecovery(reqId) {
      const list2 = this.getRecoveryRequests();
      const req = list2.find((r) => r.id === reqId);
      if (!req) throw new Error("Request not found.");
      if (this.recoveryState(req) !== "pending") throw new Error("This number expired or was already used.");
      req.status = "approved";
      req.approvedAt = (/* @__PURE__ */ new Date()).toISOString();
      this.saveRecoveryRequests(list2);
      const account = this.getStoreAccount(req.storeId);
      this.logAdminActivity({
        type: "recovery",
        text: `Approved password recovery for ${account?.shopName || req.storeId}`,
        storeId: req.storeId,
        shopId: req.shopId
      });
      return req;
    },
    /** Partner sets a new password after Admin approval (one-time). */
    completeRecovery(reqId, { newPassword = "", confirmPassword = "" } = {}) {
      const list2 = this.getRecoveryRequests();
      const req = list2.find((r) => r.id === reqId);
      if (!req || this.recoveryState(req) !== "approved") throw new Error("Recovery is not approved yet.");
      const next = String(newPassword || "").trim();
      if (next.length < 4) throw new Error("New password must be at least 4 characters.");
      if (next !== String(confirmPassword || "").trim()) throw new Error("New passwords do not match.");
      const accounts = this.getStoreAccounts();
      const acc = accounts[req.storeId];
      if (!acc) throw new Error("Store ID not found.");
      accounts[req.storeId] = { ...acc, password: next, passwordChangedAt: (/* @__PURE__ */ new Date()).toISOString() };
      this.saveStoreAccounts(accounts);
      req.status = "used";
      req.usedAt = (/* @__PURE__ */ new Date()).toISOString();
      this.saveRecoveryRequests(list2);
      this.logAdminActivity({
        type: "recovery",
        text: `Password reset completed for ${acc.shopName || req.storeId}`,
        storeId: req.storeId,
        shopId: acc.shopId
      });
      return accounts[req.storeId];
    },
    cancelOrder(orderId) {
      const order = this.order(orderId);
      if (!order) throw new Error("Order not found.");
      if (!this.canCancel(order)) {
        throw new Error("This order can no longer be cancelled.");
      }
      return this.setOrderStatus(orderId, "cancelled");
    },
    setOrderStatus(orderId, status) {
      const cur = this.order(orderId);
      if (cur && ["preparing", "ready", "completed"].includes(status) && this.awaitingPayment(cur)) {
        throw new Error("Confirm the payment first.");
      }
      const orders = this.getOrders().map((o) => {
        if (o.id !== orderId) return o;
        const next = { ...o, status };
        if (status === "cancelled") {
          next.expiresAt = null;
          if (!next.cancelledBy) next.cancelledBy = "customer";
          next.cancelledAt = (/* @__PURE__ */ new Date()).toISOString();
        }
        return next;
      });
      this.saveOrders(orders);
      return this.order(orderId);
    },
    advanceOrderStatus(orderId) {
      const order = this.order(orderId);
      if (!order) return null;
      if (["cancelled", "completed"].includes(order.status)) return order;
      const flow = ["placed", "preparing", "ready", "completed"];
      const idx = flow.indexOf(order.status);
      const next = flow[Math.min(flow.length - 1, Math.max(0, idx) + 1)];
      return this.setOrderStatus(orderId, next);
    },
    /** Draws a QR code (used for the café's share link). */
    renderQr(container, text, cellSize = 5) {
      if (!container) return;
      if (typeof import_qrcode_generator.default !== "function") {
        container.innerHTML = `<div class="qr-fallback"><code>${this.escape(text)}</code></div>`;
        return;
      }
      const qr = (0, import_qrcode_generator.default)(0, "M");
      qr.addData(String(text));
      qr.make();
      const svg2 = qr.createSvgTag(cellSize, 2);
      container.innerHTML = svg2.replace("<svg", '<svg style="width:100%;height:auto"');
    },
    escape(str) {
      return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    formatWhen(iso) {
      try {
        return new Date(iso).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit"
        });
      } catch (_) {
        return iso;
      }
    },
    brandLogoHtml() {
      return `<video src="/animated-logo.webm" autoplay muted loop playsinline aria-hidden="true"></video>`;
    },
    /** Public numbers the server publishes per café (real queue + real review rating). null until first sync. */
    shopStats(shopId) {
      try {
        const all = JSON.parse(localStorage.getItem("kapeta-shop-stats") || "null");
        if (!all || typeof all !== "object") return null;
        return all[shopId] || { active: 0, done: 0, rated: 0, avg: 0 };
      } catch (_) {
        return null;
      }
    },
    /** Rating customers see: the real average once reviews exist, otherwise the café's starting rating. */
    shopRating(shop) {
      const st = this.shopStats(shop?.id);
      const base = Number(shop?.rating) || 0;
      return st && st.rated > 0 ? { value: st.avg, count: st.rated, real: true } : { value: base, count: 0, real: false };
    },
    // ---------- café settings that customers see: payments, prep time, Coffee Passport ----------
    /** E-wallet names an owner can pick from (names only, no QR or number). */
    walletChoices: ["GCash", "Maya", "ShopeePay", "GoTyme", "Other"],
    /** Payment modes this café accepts. A café that never set it keeps the old default (all three). */
    shopPayments(shop) {
      const p = shop?.payments;
      if (!p || typeof p !== "object") return { cash: true, card: true, ewallet: true, wallets: ["GCash", "Maya"] };
      const wallets = (Array.isArray(p.wallets) ? p.wallets : []).map((w) => String(w)).filter(Boolean);
      const ewallet = !!p.ewallet && wallets.length > 0;
      const out = { cash: !!p.cash, card: !!p.card, ewallet, wallets: ewallet ? wallets : [], info: p.walletInfo && typeof p.walletInfo === "object" ? p.walletInfo : {} };
      if (!out.cash && !out.card && !out.ewallet) out.cash = true;
      return out;
    },
    /** What a customer needs to pay one e-wallet: { qr, number, name }. Empty strings when the café has not set it. */
    walletDetails(shop, provider) {
      const i2 = this.shopPayments(shop).info?.[provider] || {};
      return { qr: String(i2.qr || ""), number: String(i2.number || ""), name: String(i2.name || "") };
    },
    /** Minutes it usually takes this café to make one order (Settings > Prep time). */
    shopPrepMin(shop) {
      const n = Math.round(Number(shop?.prepMin));
      return n >= 1 && n <= 60 ? n : 5;
    },
    /** Coffee Passport settings: on/off, how many orders for a reward, and the reward text. */
    shopPassport(shop) {
      const p = shop?.passport || {};
      const goal = Math.round(Number(p.goal));
      return {
        on: !!p.on,
        goal: goal >= 2 && goal <= 50 ? goal : 10,
        reward: String(p.reward || "Free coffee").slice(0, 40)
      };
    },
    /** Who an order belongs to when we count their Passport (device id, or the name for older orders). */
    passportKey(order) {
      return String(order?.customerId || order?._d || order?.customerName || "");
    },
    /** Stamps not used yet: completed app orders at this café that were not turned into a reward. */
    passportStamps(shopId, key = null, orders = this.getOrders()) {
      return orders.filter(
        (o) => o.shopId === shopId && o.status === "completed" && o.source !== "counter" && !o.passportRedeemedAt && (key == null || this.passportKey(o) === key)
      );
    },
    /** The café gives the reward: the oldest `goal` stamps of that customer are used up. */
    redeemPassport(shopId, key) {
      const pp = this.shopPassport(this.shop(shopId));
      if (!pp.on) throw new Error("Coffee Passport is off for this caf\xE9.");
      const mine = this.passportStamps(shopId, key).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      if (mine.length < pp.goal) throw new Error(`Needs ${pp.goal} stamps. This customer has ${mine.length}.`);
      const used = new Set(mine.slice(0, pp.goal).map((o) => o.id));
      const at = (/* @__PURE__ */ new Date()).toISOString();
      this.saveOrders(this.getOrders().map((o) => used.has(o.id) ? { ...o, passportRedeemedAt: at } : o));
      return pp;
    },
    /** Café turns down an order that is not paid yet, and tells the customer why. */
    cancelOrderByShop(orderId, reason) {
      const order = this.order(orderId);
      if (!order) throw new Error("Order not found.");
      if (order.status !== "placed") throw new Error("Only orders that are not paid yet can be rejected.");
      const text = String(reason || "").trim().slice(0, 120);
      if (!text) throw new Error("Choose a reason.");
      this.saveOrders(
        this.getOrders().map(
          (o) => o.id === orderId ? { ...o, status: "cancelled", cancelReason: text, cancelledBy: "shop", cancelledAt: (/* @__PURE__ */ new Date()).toISOString(), expiresAt: null } : o
        )
      );
      return this.order(orderId);
    },
    cancelReasons: ["Out of stock", "Too busy right now", "Closing soon", "Wrong or unclear order", "Others"],
    /** "Cash", "Card", "E-wallet · GCash" */
    payName(p) {
      if (!p?.method) return "";
      if (p.method === "gcash") return "E-wallet \xB7 GCash";
      if (p.method === "ewallet") return p.provider ? `E-wallet \xB7 ${p.provider}` : "E-wallet";
      return p.method === "card" ? "Card" : "Cash";
    },
    // ---------- reviews: owner can ask to remove one, Admin decides ----------
    reviewsOfShop(shopId) {
      let all = {};
      try {
        all = JSON.parse(localStorage.getItem("kapeta-reviews") || "{}") || {};
      } catch (_) {
      }
      return Object.entries(all).map(([orderId, r]) => ({ orderId, ...r })).filter((r) => (shopId ? r.shopId === shopId : true) && !r.removedAt).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    },
    /** Admin: reviews a café asked to remove, waiting for a decision. */
    pendingReviewRemovals() {
      return this.reviewsOfShop(null).filter((r) => r.deleteRequest?.status === "pending");
    },
    requestReviewRemoval(orderId, reason = "") {
      const all = JSON.parse(localStorage.getItem("kapeta-reviews") || "{}") || {};
      const r = all[orderId];
      if (!r) throw new Error("Review not found.");
      if (r.deleteRequest?.status === "pending") throw new Error("Already sent to Admin.");
      all[orderId] = { ...r, deleteRequest: { status: "pending", at: (/* @__PURE__ */ new Date()).toISOString(), reason: String(reason || "").trim().slice(0, 200) } };
      localStorage.setItem("kapeta-reviews", JSON.stringify(all));
      return all[orderId];
    },
    /** Admin: approve = the review is removed for good, deny = it stays. */
    resolveReviewRemoval(orderId, approve) {
      const all = JSON.parse(localStorage.getItem("kapeta-reviews") || "{}") || {};
      const r = all[orderId];
      if (!r) throw new Error("Review not found.");
      const at = (/* @__PURE__ */ new Date()).toISOString();
      all[orderId] = approve ? { ...r, removedAt: at, deleteRequest: { ...r.deleteRequest || {}, status: "approved", decidedAt: at } } : { ...r, deleteRequest: { ...r.deleteRequest || {}, status: "denied", decidedAt: at } };
      localStorage.setItem("kapeta-reviews", JSON.stringify(all));
      return all[orderId];
    },
    /** Two letters for a café without a logo yet ("Monsoon Café" -> "MC"). */
    shopInitials(shop) {
      const words = String(shop?.name || "Shop").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
      const letters = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)) || "K";
      return letters.toUpperCase();
    },
    /**
     * The café's own logo (what the Partner uploaded). Until they upload one, a
     * soft monogram in a colour taken from the café name, so it never looks broken.
     * size: '' | 'sm' | 'lg' | 'xl'
     */
    shopLogoHtml(shop, size = "") {
      const cls = `st-logo${size ? ` st-logo-${size}` : ""}`;
      const name = this.escape(shop?.name || "Caf\xE9");
      if (shop?.logo) return `<span class="${cls}"><img src="${this.escape(shop.logo)}" alt="${name} logo" /></span>`;
      let h = 0;
      for (const ch of String(shop?.name || "x")) h = (h * 31 + ch.charCodeAt(0)) % 360;
      return `<span class="${cls} st-logo-mono" style="--h:${h}" role="img" aria-label="${name}">${this.escape(this.shopInitials(shop))}</span>`;
    },
    brandHtml() {
      return `<div class="brand-row"><div class="brand-mark">${this.brandLogoHtml()}</div><div class="brand-name">KapeTa</div></div>`;
    },
    nav(active) {
      const cartN = this.cartCount();
      const orderN = this.activeOrderCount();
      const cartBadge = cartN > 0 ? `<span class="nav-badge">${cartN > 99 ? "99+" : cartN}</span>` : "";
      const orderBadge = orderN > 0 ? `<span class="nav-badge">${orderN > 99 ? "99+" : orderN}</span>` : "";
      return `<nav class="bottom-nav bottom-nav-4">
      <a class="${active === "home" ? "active" : ""}" href="home">${Icons.cup}<span>Discover</span></a>
      <a class="${active === "search" ? "active" : ""}" href="search">${Icons.search}<span>Search</span></a>
      <a class="${active === "cart" ? "active" : ""}" href="cart">${Icons.bag}<span>Cart</span>${cartBadge}</a>
      <a class="${active === "orders" ? "active" : ""}" href="orders">${Icons.ticket}<span>Tickets</span>${orderBadge}</a>
    </nav>`;
    },
    cartPillHtml(shopId) {
      const count = this.cartCount(shopId);
      if (!count) return "";
      return `<a class="floating-pill" href="cart">${Icons.bag} ${count} ${count === 1 ? "item" : "items"} \xB7 ${this.peso(this.cartTotal(shopId))} \u2192</a>`;
    },
    snack(message) {
      let wrap = document.querySelector(".snackbar-wrap");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.className = "snackbar-wrap";
        document.body.appendChild(wrap);
      }
      const el = document.createElement("div");
      el.className = "snackbar";
      el.textContent = message;
      wrap.appendChild(el);
      try {
        if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(12);
      } catch (_) {
      }
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = "translateY(8px)";
        el.style.transition = "opacity 0.22s ease, transform 0.22s ease";
        setTimeout(() => el.remove(), 220);
      }, 2400);
    },
    pulseCartPill() {
      const pill = document.querySelector(".floating-pill");
      if (!pill) return;
      pill.classList.remove("pulse");
      void pill.offsetWidth;
      pill.classList.add("pulse");
    },
    shopCard(shop, { asButton = false } = {}) {
      const open = shop.open;
      const vibe = `${open ? `<span class="pill pill-open">\u25CF Open</span>` : `<span class="pill pill-closed">Closed</span>`}<span class="pill pill-soft">${Number(shop.distanceKm || 0).toFixed(1)} km</span>`;
      const veil = open ? "" : `<div class="closed-veil"><strong>Closed</strong><span class="text-sm">Unavailable right now</span></div>`;
      const actions = `
      <div class="shop-actions">
        <button type="button" class="shop-sec-btn" data-route-shop="${shop.id}" aria-label="Route to ${shop.name}">${Icons.route}<span>Route</span></button>
        ${open ? `<button type="button" class="order-cta" data-open-shop="${shop.id}">Order ${Icons.arrow}</button>` : `<span class="order-cta is-muted">Opens ${this.time12(shop.openTime)}</span>`}
      </div>`;
      const ph = this.isCoverPlaceholder(shop);
      return `
      <article class="shop-card ${open ? "open" : "closed"}" data-shop-card="${shop.id}">
        <div class="cover${ph ? " is-placeholder" : ""}">
          <img src="${ph ? "/no-photo.svg" : shop.image}" alt="${ph ? "Café photo coming soon" : shop.name}" />
          <div class="cover-pills">${vibe}</div>
          ${veil}
        </div>
        <div class="shop-body">
          <div class="row-between">
            <h2>${shop.name}</h2>
            <span class="text-sm shop-rating">${Icons.star} ${shop.rating.toFixed(1)}</span>
          </div>
          <div class="shop-meta">
            <span class="shop-meta-line">${Icons.pin}<span>${shop.address}</span></span>
            <span class="shop-meta-line">${Icons.clock}<span>${this.time12(shop.openTime)} \u2013 ${this.time12(shop.closeTime)}</span></span>
          </div>
          <div class="pay-chips">
            ${(() => {
        const p = this.shopPayments(shop);
        return [p.cash && "Cash", p.card && "Card", ...p.ewallet ? p.wallets : []].filter(Boolean).map((n) => `<span class="pay-chip">${this.escape(n)}</span>`).join("");
      })()}
            <span class="pay-chip">QR pickup</span>
          </div>
          ${actions}
        </div>
      </article>`;
    },
    bindShopCards(root = document) {
      root.querySelectorAll("[data-open-shop]").forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.openShop(btn.dataset.openShop);
        };
      });
      root.querySelectorAll("[data-shop-card]").forEach((card) => {
        card.onclick = (e) => {
          if (e.target.closest("[data-route-shop],[data-open-shop]")) return;
          const id = card.dataset.shopCard;
          const shop = this.shop(id);
          if (!shop) return;
          if (shop.open) this.openShop(id);
          else card.dispatchEvent(new CustomEvent("kapeta:closed-shop", { bubbles: true, detail: { shop } }));
        };
      });
      root.querySelectorAll("[data-route-shop]").forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const shop = this.shop(btn.dataset.routeShop);
          if (!shop) return;
          const q = encodeURIComponent(`${shop.address}, ${shop.area}`);
          window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank", "noopener");
        };
      });
    }
  };
  if (typeof window !== "undefined") {
    window.KapeTa = KapeTa;
    window.Icons = Icons;
  }

  // lib/kapeta/customer.ts
  var ACTIVE = ["placed", "preparing", "ready"];
  var THEME_KEY = "kapeta-theme";
  var PAY_KEY = "kapeta-pay-choice";
  var REVIEWS_KEY = "kapeta-reviews";
  var WEATHER_KEY = "kapeta-weather-v3";
  var WEATHER_TTL_MS = 20 * 60 * 1e3;
  var svg = (inner, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${inner}</svg>`;
  var ICONS = {
    cup: svg('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2"/><path d="M10 2v2"/><path d="M14 2v2"/>'),
    search: svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    bag: svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    ticket: svg('<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4Z"/><path d="M9 7v10"/>'),
    map: svg('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15"/><path d="M15 6v15"/>'),
    pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
    drop: svg('<path d="M12 2.7s6.5 7.1 6.5 11.8a6.5 6.5 0 0 1-13 0C5.5 9.8 12 2.7 12 2.7Z"/>'),
    wind: svg('<path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/><path d="M17.7 7.7A2.5 2.5 0 1 1 19 12H2"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    route: svg('<polygon points="3 11 22 2 13 21 11 13 3 11"/>'),
    arrow: svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    back: svg('<path d="m15 18-6-6 6-6"/>'),
    chevron: svg('<path d="m9 18 6-6-6-6"/>'),
    spark: svg('<path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6Z"/><path d="M19 16v4"/><path d="M17 18h4"/>'),
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.9 6.9L22 10l-5 4.6L18.2 22 12 18.3 5.8 22 7 14.6 2 10l7.1-1.1L12 2z"/></svg>`,
    starLine: svg('<path d="m12 2 2.9 6.9L22 10l-5 4.6L18.2 22 12 18.3 5.8 22 7 14.6 2 10l7.1-1.1L12 2z"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
    moon: svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
    cloud: svg('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'),
    rain: svg('<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>'),
    storm: svg('<path d="M6 16.33A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.97"/><path d="m13 12-3 5h4l-3 5"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    close: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    plus: svg('<path d="M5 12h14"/><path d="M12 5v14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    copy: svg('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
    cash: svg('<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01"/><path d="M18 12h.01"/>'),
    card: svg('<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>'),
    phone: svg('<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>'),
    download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
    award: svg('<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>'),
    refresh: svg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    // Partner (café owner) side — same stroke style as the customer icons
    home: svg('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>'),
    scan: svg('<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>'),
    grid: svg('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="M7 15v3"/><path d="M12 9v9"/><path d="M17 5v13"/>'),
    store: svg('<path d="m2 7 1.5-4h17L22 7"/><path d="M2 7a3 3 0 0 0 5 2 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5-2"/><path d="M4 11v9h16v-9"/><path d="M10 20v-5h4v5"/>'),
    logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
    menu: svg('<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>'),
    qr: svg('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    sliders: svg('<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/>'),
    bolt: svg('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>'),
    message: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
    bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    receipt: svg('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>'),
    share: svg('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>'),
    user: svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    upload: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'),
    camera: svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'),
    locate: svg('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>'),
    lock: svg('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    image: svg('<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>')
  };
  var i = (name, cls = "") => `<span class="k-i ${cls}" aria-hidden="true">${ICONS[name] || ""}</span>`;
  var esc = (v) => KapeTa.escape(v ?? "");
  var hash = (str) => {
    let h = 5381;
    for (let n = 0; n < str.length; n++) h = (h << 5) + h + str.charCodeAt(n) >>> 0;
    return h;
  };
  var readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  var lastNight = null;
  var Cx = {
    icons: ICONS,
    i,
    esc,
    // ---------- theme: dark 6 PM – 6 AM, light during the day ----------
    isNight() {
      let pick = null;
      try {
        pick = sessionStorage.getItem(THEME_KEY);
      } catch (_) {
      }
      if (pick === "night") return true;
      if (pick === "day") return false;
      const h = (/* @__PURE__ */ new Date()).getHours();
      return h >= 18 || h < 6;
    },
    applyTheme() {
      const root = document.documentElement;
      const night = this.isNight();
      root.classList.add("kt-c");
      root.classList.toggle("kt-night", night);
      root.classList.toggle("kt-day", !night);
      root.style.colorScheme = night ? "dark" : "light";
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", night ? "#14100d" : "#faf6ef");
      if (lastNight !== night) {
        lastNight = night;
        window.dispatchEvent(new Event("kapeta:theme"));
      }
    },
    /** Manual switch lasts for this visit; the next visit follows the clock again. */
    toggleTheme() {
      try {
        sessionStorage.setItem(THEME_KEY, this.isNight() ? "day" : "night");
      } catch (_) {
      }
      this.applyTheme();
    },
    greeting() {
      const h = (/* @__PURE__ */ new Date()).getHours();
      const part = h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      const me = KapeTa.isCustomerIn() ? KapeTa.customer() : null;
      return `${part}, ${me?.firstName || "Customer"}`;
    },
    // ---------- the signed-in customer ----------
    me() {
      return KapeTa.isCustomerIn() ? KapeTa.customer() : null;
    },
    /** Small round photo (or initials) for the top bar and profile. */
    avatarHtml(c, cls = "") {
      const name = KapeTa.customerFullName(c) || "You";
      const initials = ((c?.firstName || "?")[0] + (c?.lastName || "")[0] || "").toUpperCase();
      return c?.photo ? `<span class="k-avatar ${cls}"><img src="${esc(c.photo)}" alt="${esc(name)}" /></span>` : `<span class="k-avatar ${cls}" aria-hidden="true">${esc(initials || "?")}</span>`;
    },
    // ---------- orders that belong to the signed-in customer ----------
    customerOrders() {
      const me = this.me();
      if (!me) return [];
      return KapeTa.getOrders().filter((o) => !KapeTa.isDemoOrder(o) && o.source !== "counter" && o.customerId === me.id);
    },
    isActiveTicket(order) {
      return !!order && ACTIVE.includes(order.status);
    },
    /** One short line for where the payment stands. */
    payState(order) {
      const pay = KapeTa.orderPayment(order);
      const wallet = pay.provider || "E-wallet";
      if (order?.status === "cancelled") return { tone: "off", text: "Cancelled" };
      if (pay.status === "paid") return { tone: "ok", text: "Paid" };
      if (pay.status === "review") return { tone: "wait", text: "Under review" };
      if (pay.status === "rejected") return { tone: "bad", text: "Payment not accepted" };
      if (pay.method === "ewallet") return { tone: "warn", text: `Pay with ${wallet}` };
      return { tone: "warn", text: pay.method === "card" ? "Pay by card at the counter" : "Pay cash at the counter" };
    },
    // ---------- live queue: real numbers from the café's own orders (server) + the café's Rush switch ----------
    queue(shop) {
      if (!shop?.open) return { count: 0, level: "closed", label: "Closed", vibe: "Closed", wait: 0 };
      const st = KapeTa.shopStats(shop.id);
      let count;
      if (st) {
        count = st.active;
      } else {
        const real = KapeTa.getOrders().filter(
          (o) => o.shopId === shop.id && !KapeTa.isDemoOrder(o) && this.isActiveTicket(o)
        ).length;
        count = real + hash(`${shop.id}:${Math.floor(Date.now() / 6e5)}`) % 5;
      }
      const rush = !!shop.rush;
      const prep = KapeTa.shopPrepMin(shop);
      const level = rush || count >= 6 ? "busy" : count >= 3 ? "moderate" : "chill";
      return {
        count,
        level,
        rush,
        label: rush ? "Busy now" : count === 0 ? "No queue" : `${count} in line`,
        vibe: level === "busy" ? "Busy" : level === "moderate" ? "Moderate" : "Chill",
        wait: prep + count * Math.max(1, Math.round(prep * 0.4)) + (rush ? 10 : 0)
      };
    },
    // ---------- weather (Open-Meteo, no key) ----------
    weatherInfo(code, day) {
      if (code === 0) return { label: "Clear", icon: day ? "sun" : "moon" };
      if (code <= 2) return { label: "Partly cloudy", icon: day ? "sun" : "moon" };
      if (code === 3 || code === 45 || code === 48) return { label: code === 3 ? "Cloudy" : "Foggy", icon: "cloud" };
      if (code >= 95) return { label: "Thunderstorm", icon: "storm" };
      if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return { label: "Rainy", icon: "rain" };
      return { label: "Cloudy", icon: "cloud" };
    },
    async weather() {
      try {
        const cached = JSON.parse(sessionStorage.getItem(WEATHER_KEY) || "null");
        if (cached && Date.now() - cached.at < WEATHER_TTL_MS) return cached.data;
      } catch (_) {
      }
      let lat = 6.9549;
      let lng = 126.216;
      let place = "Mati City";
      try {
        const perm = await navigator.permissions?.query({ name: "geolocation" });
        if (perm?.state === "granted") {
          const pos = await new Promise(
            (resolve2, reject) => navigator.geolocation.getCurrentPosition(resolve2, reject, { timeout: 4e3, maximumAge: 6e5 })
          );
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
          place = "Near you";
        }
      } catch (_) {
      }
      const ctrl = new AbortController();
      const timer2 = setTimeout(() => ctrl.abort(), 6e3);
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error("Weather unavailable");
        const cur = (await res.json()).current;
        const day = cur.is_day === 1;
        const data = {
          temp: Math.round(cur.temperature_2m),
          feels: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
          humidity: Math.round(cur.relative_humidity_2m ?? 0),
          wind: Math.round(cur.wind_speed_10m ?? 0),
          code: cur.weather_code,
          day,
          place,
          ...this.weatherInfo(cur.weather_code, day)
        };
        try {
          sessionStorage.setItem(WEATHER_KEY, JSON.stringify({ at: Date.now(), data }));
        } catch (_) {
        }
        return data;
      } finally {
        clearTimeout(timer2);
      }
    },
    /** One friendly line: what the weather calls for. */
    weatherHint(w) {
      if (!w) return "";
      if (w.icon === "storm") return "Stormy out there. A hot drink and a safe pickup.";
      if (w.icon === "rain") return "Warm up indoors with freshly brewed coffee";
      if (!w.day) return w.temp >= 27 ? "Warm night. Something cold, or decaf." : "Cool night. Try something warm.";
      if (w.feels >= 35) return "Very hot. Go for an iced drink.";
      if (w.temp >= 30) return "Hot day. Iced drinks hit the spot.";
      if (w.temp <= 24) return "Cool morning. Hot coffee time.";
      return "Nice weather for any drink.";
    },
    cachedWeather() {
      try {
        return JSON.parse(sessionStorage.getItem(WEATHER_KEY) || "null")?.data || null;
      } catch (_) {
        return null;
      }
    },
    // ---------- payment choice (Cash/Card at the counter, or e-wallet with a screenshot) ----------
    /** Only the ways the café turned on (Partner > Settings > Payments). */
    payOptions(shop) {
      const p = KapeTa.shopPayments(shop);
      const out = [];
      if (p.cash) out.push({ id: "cash", label: "Cash", hint: "Pay at the counter", icon: "cash" });
      if (p.card) out.push({ id: "card", label: "Card", hint: "Tap or swipe at the counter", icon: "card" });
      const wallets = p.wallets.filter((w) => {
        const d = KapeTa.walletDetails(shop, w);
        return d.qr || d.number;
      });
      if (p.ewallet && wallets.length) out.push({ id: "ewallet", label: "E-wallet", hint: `${wallets.join(" \xB7 ")} \xB7 send a screenshot`, icon: "phone", wallets });
      if (!out.length) out.push({ id: "cash", label: "Cash", hint: "Pay at the counter", icon: "cash" });
      return out;
    },
    /** What the customer used last, but only if this café accepts it. */
    getPayChoice(shop) {
      const opts = this.payOptions(shop);
      const saved = localStorage.getItem(PAY_KEY);
      const opt = opts.find((o) => o.id === saved) || opts[0];
      let provider = "";
      if (opt?.id === "ewallet") {
        const last = localStorage.getItem(PAY_KEY + "-wallet") || "";
        provider = opt.wallets.includes(last) ? last : opt.wallets[0];
      }
      return { method: opt?.id || "cash", provider };
    },
    savePayChoice(method, provider = "") {
      if (["cash", "card", "ewallet"].includes(method)) localStorage.setItem(PAY_KEY, method);
      if (provider) localStorage.setItem(PAY_KEY + "-wallet", provider);
    },
    payLabel(order) {
      const c = order?.payChoice || order?.payment;
      if (!c?.method) return "Pay at the counter";
      if (c.method === "gcash") return "GCash";
      if (c.method === "ewallet") return c.provider || "E-wallet";
      return c.method === "card" ? "Card at the counter" : "Cash at the counter";
    },
    // ---------- "I'm 5 mins away" ----------
    canMarkArriving(order) {
      return this.isActiveTicket(order) && !order.arrivingAt;
    },
    markArriving(orderId) {
      const order = KapeTa.order(orderId);
      if (!this.canMarkArriving(order)) throw new Error("This ticket can no longer be updated.");
      const arrivingAt = (/* @__PURE__ */ new Date()).toISOString();
      KapeTa.saveOrders(KapeTa.getOrders().map((o) => o.id === orderId ? { ...o, arrivingAt } : o));
      return KapeTa.order(orderId);
    },
    // ---------- reviews (saved on this device) ----------
    getReviews() {
      const all = readJson(REVIEWS_KEY, {});
      return all && typeof all === "object" ? all : {};
    },
    getReview(orderId) {
      const r = this.getReviews()[orderId];
      return r && !r.removedAt ? r : null;
    },
    saveReview(orderId, { rating, text = "" } = {}) {
      const order = KapeTa.order(orderId);
      if (!order || order.status !== "completed") throw new Error("You can review after pickup.");
      const stars = Math.min(5, Math.max(1, Math.round(Number(rating) || 0)));
      if (!stars) throw new Error("Tap a star to rate.");
      const all = this.getReviews();
      if (all[orderId]?.removedAt) throw new Error("This review was removed.");
      all[orderId] = {
        ...all[orderId]?.deleteRequest ? { deleteRequest: all[orderId].deleteRequest } : {},
        shopId: order.shopId,
        shopName: order.shopName,
        rating: stars,
        text: String(text || "").trim().slice(0, 240),
        at: (/* @__PURE__ */ new Date()).toISOString()
      };
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
      return all[orderId];
    },
    starsHtml(rating, { interactive = false } = {}) {
      return `<div class="k-stars ${interactive ? "is-input" : ""}" ${interactive ? 'role="radiogroup" aria-label="Rating"' : `aria-label="${rating} out of 5"`}>
      ${[1, 2, 3, 4, 5].map(
        (n) => interactive ? `<button type="button" class="${n <= rating ? "on" : ""}" data-star="${n}" role="radio" aria-checked="${n === rating}" aria-label="${n} star${n === 1 ? "" : "s"}">${ICONS.star}</button>` : `<span class="${n <= rating ? "on" : ""}">${ICONS.star}</span>`
      ).join("")}
    </div>`;
    },
    // ---------- Coffee Passport: only cafés that turned it on; every completed order is a stamp ----------
    passport() {
      const orders = this.customerOrders();
      const cards = KapeTa.sortedShops().map((shop) => ({ shop, pp: KapeTa.shopPassport(shop) })).filter((x) => x.pp.on).map(({ shop, pp }) => {
        const stamps = KapeTa.passportStamps(shop.id, null, orders).length;
        return { shop, goal: pp.goal, reward: pp.reward, stamps, ready: stamps >= pp.goal };
      }).sort((a, b) => Number(b.ready) - Number(a.ready) || b.stamps - a.stamps);
      return { cards };
    },
    // ---------- Ask: quick picks from menus of cafés open now (rule-based preview) ----------
    askPicks: [
      { id: "iced", label: "Iced" },
      { id: "hot", label: "Hot" },
      { id: "budget", label: "Under \u20B1120" },
      { id: "near", label: "Closest to me" },
      { id: "pastry", label: "Pastry" },
      { id: "noncoffee", label: "Non-coffee" }
    ],
    ask({ pick = "", text = "" } = {}) {
      const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const rows = [];
      for (const shop of KapeTa.sortedShops({ openOnly: true })) {
        const catName = new Map((shop.categories || []).map((c) => [c.id, c.name]));
        for (const p of KapeTa.productsOf(shop.id)) {
          const sizes = KapeTa.orderableSizes(p);
          if (!sizes.length) continue;
          const price = Math.min(...sizes.map((s) => Number(s.price) || 0));
          const cat = `${p.category || ""} ${catName.get(p.category) || ""}`.toLowerCase();
          const name = String(p.name || "").toLowerCase();
          const iced = /iced|cold|frapp/.test(`${cat} ${name}`);
          const pastry = /pastr|bread|cake|food|snack/.test(cat) || /croissant|muffin|cookie|sandwich|cake/.test(name);
          const noncoffee = /non/.test(cat) || /matcha|choco|tea\b/.test(name);
          const ok = pick === "iced" ? iced : pick === "hot" ? !iced && !pastry : pick === "budget" ? price > 0 && price <= 120 : pick === "near" ? shop.distanceKm <= 1.5 : pick === "pastry" ? pastry : pick === "noncoffee" ? noncoffee && !pastry : true;
          if (!ok) continue;
          const hay = `${name} ${p.description || ""} ${cat} ${shop.name} ${shop.area}`.toLowerCase();
          if (words.length && !words.every((w) => hay.includes(w))) continue;
          rows.push({ product: p, shop, price });
        }
      }
      rows.sort((a, b) => a.shop.distanceKm - b.shop.distanceKm || b.shop.rating - a.shop.rating || a.price - b.price);
      const perShop = /* @__PURE__ */ new Map();
      const out = [];
      for (const r of rows) {
        const n = perShop.get(r.shop.id) || 0;
        if (n >= 2) continue;
        perShop.set(r.shop.id, n + 1);
        out.push(r);
        if (out.length >= 6) break;
      }
      return out;
    },
    /** Suggested starting pick from the weather (hot day → iced, rain → hot). */
    askDefaultPick() {
      const w = this.cachedWeather();
      if (!w) return "";
      if (w.icon === "rain" || w.icon === "storm") return "hot";
      if (w.temp >= 30 && w.day) return "iced";
      return "";
    },
    // ---------- install as app ----------
    initInstall() {
      if (window.__ktInstallInit) return;
      window.__ktInstallInit = true;
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        window.__ktInstall = e;
        window.dispatchEvent(new Event("kapeta:install"));
      });
    },
    canInstall() {
      return !!window.__ktInstall;
    },
    isStandalone() {
      return window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
    },
    async install() {
      const ev = window.__ktInstall;
      if (!ev) return false;
      ev.prompt();
      const choice = await ev.userChoice;
      window.__ktInstall = null;
      return choice?.outcome === "accepted";
    },
    // ---------- templates ----------
    nav(active) {
      const items = [
        ["home", "Discover", "cup", "/home"],
        ["search", "Map", "map", "/search"],
        ["cafes", "Caf\xE9s", "pin", "/cafes"],
        ["ask", "Ask AI", "spark", "/ask"],
        ["cart", "Bag", "bag", "/cart"]
      ];
      return `<nav class="k-tabbar" aria-label="Primary">
      ${items.map(
        ([id, label, icon, href]) => `
        <a class="${active === id ? "active" : ""}${id === "ask" ? " k-tab-ask" : ""}" href="${href}" ${active === id ? 'aria-current="page"' : ""}>
          ${i(icon)}<span>${label}</span>
          ${id === "cart" ? '<b class="k-badge" data-k-bag-count hidden></b>' : ""}
        </a>`
      ).join("")}
    </nav>`;
    },
    mountNav(active) {
      const el = document.getElementById("nav");
      if (el) el.innerHTML = this.nav(active);
      this.syncBadges();
    },
    /** Bag and ticket counters in the top nav and the bottom tab bar. */
    syncBadges() {
      const set2 = (attr, n) => document.querySelectorAll(`[${attr}]`).forEach((el) => {
        el.hidden = n <= 0;
        el.textContent = n > 99 ? "99+" : String(n);
      });
      set2("data-k-bag-count", KapeTa.cartCount());
      set2("data-k-ticket-count", this.customerOrders().filter((o) => this.isActiveTicket(o)).length);
    },
    hoursLine(shop) {
      if (shop.listingOnly) return "Hours not confirmed yet";
      return shop.open ? `Open until ${KapeTa.time12(shop.closeTime)}` : `Opens ${KapeTa.time12(shop.openTime)}`;
    },
    tagsHtml(shop) {
      const q = this.queue(shop);
      return shop.open ? `<span class="k-tag is-open"><i class="k-dot"></i>Open</span><span class="k-tag is-${q.level}">${q.label}</span>` : `<span class="k-tag">Closed</span>`;
    },
    shopCard(shop) {
      const open = shop.open;
      const ph = KapeTa.isCoverPlaceholder(shop);
      return `
      <article class="k-card ${open ? "" : "is-closed"}" data-shop-card="${shop.id}" tabindex="0" role="link" aria-label="${esc(shop.name)}, ${open ? "open" : "closed"}">
        <div class="k-card-media${ph ? " is-placeholder" : ""}">
          <img src="${ph ? "/no-photo.svg" : shop.image}" alt="" loading="lazy" />
          <div class="k-card-tags">${this.tagsHtml(shop)}</div>
        </div>
        <div class="k-card-body">
          <div class="k-card-head">
            <div class="k-card-id">${KapeTa.shopLogoHtml(shop, "sm")}<h3>${esc(shop.name)}</h3></div>
            <span class="k-rating">${ICONS.star}${Number(KapeTa.shopRating(shop).value || 0).toFixed(1)}</span>
          </div>
          <p class="k-meta">${i("pin")}<span>${esc(shop.address)} \xB7 ${Number(shop.distanceKm || 0).toFixed(1)} km</span></p>
          <p class="k-meta">${i("clock")}<span>${this.hoursLine(shop)}</span></p>
          <div class="k-card-foot">
            <button type="button" class="k-quiet-btn" data-route-shop="${shop.id}" aria-label="Directions to ${esc(shop.name)}">${i("route")}Route</button>
            ${open ? `<button type="button" class="k-cta-sm" data-open-shop="${shop.id}">Order${i("arrow")}</button>` : `<span class="k-foot-note">${shop.listingOnly ? "Not taking orders yet" : "Closed now"}</span>`}
          </div>
        </div>
      </article>`;
    },
    /** Compact row: map list and "open nearby" suggestions. */
    shopRow(shop, { route = false } = {}) {
      const ph = KapeTa.isCoverPlaceholder(shop);
      const tail = route ? `<span class="k-row-route" role="button" tabindex="0" data-route-shop="${shop.id}" aria-label="Route to ${esc(shop.name)}">${i("route")}</span>` : i("chevron", "k-row-go");
      return `
      <button type="button" class="k-row ${shop.open ? "" : "is-closed"}" data-shop-card="${shop.id}">
        <span class="k-row-thumb${ph ? " is-placeholder" : ""}"><img src="${ph ? "/no-photo.svg" : shop.image}" alt="" loading="lazy" />${KapeTa.shopLogoHtml(shop, "sm")}</span>
        <span class="k-row-main">
          <strong>${esc(shop.name)}</strong>
          <span class="k-row-sub">${esc(shop.area)} \xB7 ${Number(shop.distanceKm || 0).toFixed(1)} km \xB7 ${this.hoursLine(shop)}</span>
          <span class="k-row-tags">${this.tagsHtml(shop)}</span>
        </span>
        ${tail}
      </button>`;
    },
    skeletonCards(n = 3) {
      return Array.from({ length: n }).map(
        () => `
      <div class="k-card k-skel" aria-hidden="true">
        <div class="k-card-media"></div>
        <div class="k-card-body"><span></span><span></span><span></span></div>
      </div>`
      ).join("");
    },
    bindShopCards(root = document) {
      const openOrExplain = (id, el) => {
        const shop = KapeTa.shop(id);
        if (!shop) return;
        if (shop.open) KapeTa.openShop(id);
        else el.dispatchEvent(new CustomEvent("kapeta:closed-shop", { bubbles: true, detail: { shop } }));
      };
      root.querySelectorAll("[data-open-shop]").forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          KapeTa.openShop(btn.dataset.openShop);
        };
      });
      root.querySelectorAll("[data-route-shop]").forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.openRoute(btn.dataset.routeShop);
        };
      });
      root.querySelectorAll("[data-shop-card]").forEach((card) => {
        card.onclick = (e) => {
          if (e.target.closest("[data-route-shop],[data-open-shop]")) return;
          openOrExplain(card.dataset.shopCard, card);
        };
        card.onkeydown = (e) => {
          if (e.key !== "Enter" || e.target !== card) return;
          openOrExplain(card.dataset.shopCard, card);
        };
      });
    },
    /** Route lives in our own Live Map: /search?route=<shopId>. */
    openRoute(shopId) {
      if (!KapeTa.shop(shopId)) return;
      location.href = `/search?route=${encodeURIComponent(shopId)}`;
    },
    /** Default start point when location is not allowed (the demo "you": Mati Baywalk, Mati City). */
    homePoint: { lat: 6.9505, lng: 126.215 },
    /** Customer position: asks once; falls back to the demo home point. */
    async locate({ ask = true, timeout = 8e3 } = {}) {
      if (!navigator.geolocation) return { ...this.homePoint, real: false };
      try {
        if (!ask) {
          const perm = await navigator.permissions?.query({ name: "geolocation" });
          if (perm?.state !== "granted") return { ...this.homePoint, real: false };
        }
        const pos = await new Promise(
          (resolve2, reject) => navigator.geolocation.getCurrentPosition(resolve2, reject, { enableHighAccuracy: true, timeout, maximumAge: 6e4 })
        );
        return { lat: pos.coords.latitude, lng: pos.coords.longitude, real: true };
      } catch (_) {
        return { ...this.homePoint, real: false };
      }
    },
    /** Straight-line distance in km. */
    haversineKm(a, b) {
      const R = 6371;
      const rad = (d) => d * Math.PI / 180;
      const dLat = rad(b.lat - a.lat);
      const dLng = rad(b.lng - a.lng);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(h));
    },
    /**
     * Road route from `from` to the shop. Uses the public OSRM demo router (no key);
     * when it is unreachable we fall back to a straight line so the map still helps.
     * Returns { points: [[lat,lng],...], km, driveMin, walkMin, road }.
     */
    async route(from, shop) {
      const to = { lat: shop.lat, lng: shop.lng };
      const straight = () => {
        const km = this.haversineKm(from, to) * 1.3;
        return { points: [[from.lat, from.lng], [to.lat, to.lng]], km, driveMin: Math.max(2, Math.round(km / 22 * 60)), walkMin: Math.max(1, Math.round(km / 4.8 * 60)), road: false };
      };
      const ctrl = new AbortController();
      const timer2 = setTimeout(() => ctrl.abort(), 7e3);
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error("router");
        const r = (await res.json()).routes?.[0];
        if (!r) throw new Error("no route");
        const km = r.distance / 1e3;
        return {
          points: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          km,
          driveMin: Math.max(1, Math.round(r.duration / 60)),
          walkMin: Math.max(1, Math.round(km / 4.8 * 60)),
          road: true
        };
      } catch (_) {
        return straight();
      } finally {
        clearTimeout(timer2);
      }
    },
    emptyState({ icon = "ticket", title, text, cta = "Explore caf\xE9s", href = "/home", suggest = true } = {}) {
      const open = suggest ? KapeTa.nearbyOpenShops("", 3) : [];
      return `
      <div class="k-empty">
        <div class="k-empty-icon">${i(icon)}</div>
        <h2>${title}</h2>
        <p>${text}</p>
        ${cta ? `<a class="btn btn-primary" href="${href}">${cta}</a>` : ""}
        ${open.length ? `<div class="k-empty-suggest">
                <p class="k-label">Open nearby</p>
                <div class="k-rows">${open.map((s) => this.shopRow(s)).join("")}</div>
              </div>` : ""}
      </div>`;
    },
    closedSuggest(shop) {
      const open = KapeTa.nearbyOpenShops(shop?.id, 3);
      return `
      <p class="k-dialog-text"><strong>${esc(shop.name)}</strong> is closed right now. It usually opens at ${KapeTa.time12(shop.openTime)}.</p>
      ${open.length ? `<p class="k-label">Open nearby instead</p><div class="k-rows">${open.map((s) => this.shopRow(s)).join("")}</div>` : `<p class="k-dialog-text">No other caf\xE9s are open right now. Please check back later.</p>`}`;
    },
    bagBar(shopId) {
      const count = KapeTa.cartCount(shopId);
      if (!count) return "";
      return `<a class="k-bagbar" href="/cart?shop=${encodeURIComponent(shopId)}">
      <span class="k-bagbar-main">${i("bag")}View bag</span>
      <span class="k-bagbar-sum">${count} ${count === 1 ? "item" : "items"} \xB7 ${KapeTa.peso(KapeTa.cartTotal(shopId))}</span>
    </a>`;
    },
    async copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (_2) {
        }
        ta.remove();
        return ok;
      }
    }
  };
  if (typeof window !== "undefined") window.Cx = Cx;

  // lib/kapeta/vendor.ts
  var LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  var pending = /* @__PURE__ */ new Map();
  function loadScript(src) {
    const known = pending.get(src);
    if (known) return known;
    const p = new Promise((resolve2, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      el.onload = () => resolve2();
      el.onerror = () => reject(new Error(`Could not load ${src}`));
      document.head.appendChild(el);
    });
    pending.set(src, p);
    return p;
  }
  async function loadVendors(names3) {
    const w = window;
    await Promise.all(
      names3.map(async (name) => {
        if (name === "leaflet") {
          if (!w.L) await loadScript(LEAFLET_JS);
        } else if (name === "chart") {
          if (!w.Chart) w.Chart = (await Promise.resolve().then(() => (init_auto(), auto_exports))).default;
        }
      })
    );
  }

  // lib/kapeta/account.ts
  var esc2 = (v) => KapeTa.escape(v ?? "");
  var TERMS_HTML = `
<h3>1. Terms of use</h3>
<p>KapeTa lets you find caf\xE9s in Mati City, order ahead, and pick up without the wait. By creating an account you agree to use it honestly.</p>
<ul>
<li>Browsing is free. You need an account to add to your bag, check out, or see My Orders.</li>
<li>Give your real name, contact number and area so the caf\xE9 can find your order.</li>
<li>Cash or card: pay at the counter. An order that is not paid within 20 minutes is cancelled automatically.</li>
<li>E-wallet: send the payment, then upload a clear screenshot. The caf\xE9 checks it and approves it or turns it down. While the caf\xE9 reviews it, the 20-minute timer pauses.</li>
<li>A caf\xE9 may cancel an order it cannot prepare (out of stock, too busy, closing). You will see the reason.</li>
<li>Do not make accounts for other people, and keep your password private.</li>
</ul>
<h3>2. Privacy</h3>
<p>We collect only what is needed to run your account and your pickups:</p>
<ul>
<li><strong>Profile:</strong> first name, last name, middle initial, contact number, email, and optional profile photo and landmark note.</li>
<li><strong>Location:</strong> your GPS spot or the area you pick, used to show distance. Caf\xE9s only see how far you are and your area, never your exact location.</li>
<li><strong>Orders:</strong> items, notes, payment method and any payment screenshot. These are shared with the caf\xE9 you order from so it can prepare your order and check your payment.</li>
<li><strong>Password:</strong> used only to sign you in.</li>
</ul>
<p>We do not sell your data. You stay signed in until you log out. From your Profile you can edit your details, change your password, or delete your account. Deleting removes your profile and sign-in; past orders stay with the caf\xE9s as plain records.</p>
<p><strong>Test build:</strong> this is not a live production system yet, so your data is kept on this project's server.</p>
<p><strong>End of Terms &amp; Privacy.</strong></p>
`;
  var BARANGAY_NAMES = [
    "Badas",
    "Bobon",
    "Buso",
    "Cabuaya",
    "Central",
    "Culian",
    "Dahican",
    "Danao",
    "Dawan",
    "Don Enrique Lopez",
    "Don Martin Marundan",
    "Don Salvador Lopez, Sr.",
    "Langka",
    "Lawigan",
    "Libudon",
    "Luban",
    "Macambol",
    "Mamali",
    "Matiao",
    "Mayo",
    "Sainz",
    "Sanghay",
    "Tagabakid",
    "Tagbinonga",
    "Taguibo",
    "Tamisan",
    "Madang"
  ];
  var MATI_CENTER = { lat: 6.9549, lng: 126.216 };
  var AREAS = BARANGAY_NAMES.map((name) => ({
    id: name,
    label: name === "Central" ? "Central (Poblacion)" : name
  }));
  function normBrgy(s) {
    return String(s || "").toLowerCase().replace(/\(.*?\)/g, " ").replace(/\bpoblacion\b|\bcity proper\b/g, "central").replace(/\b(brgy|barangay)\b/g, " ").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function matchBarangay(name) {
    const n = normBrgy(name);
    if (!n) return "";
    const hit = AREAS.find((a) => normBrgy(a.id) === n);
    return hit ? hit.id : "";
  }
  async function barangayAt(lat, lng) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=16&lat=${lat}&lon=${lng}`;
      const res = await fetch(url, { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(6e3) });
      if (!res.ok) return null;
      const a = (await res.json())?.address || {};
      const candidates = [a.suburb, a.village, a.town, a.municipality, a.neighbourhood, a.quarter, a.hamlet];
      const id = candidates.map(matchBarangay).find(Boolean) || "";
      const raw = candidates.find((c) => c && String(c).trim()) || "";
      return { id, raw: id || raw };
    } catch (_) {
      return null;
    }
  }
  async function spotOfBarangay(name) {
    try {
      const q = encodeURIComponent(`Brgy. ${name}, Mati City, Davao Oriental, Philippines`);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${q}`, {
        headers: { "Accept-Language": "en" },
        signal: AbortSignal.timeout(6e3)
      });
      const hit = (await res.json())?.[0];
      if (hit) return { lat: Number(hit.lat), lng: Number(hit.lon) };
    } catch (_) {
    }
    return { lat: MATI_CENTER.lat, lng: MATI_CENTER.lng };
  }
  var LOC_REFRESH_KEY = "kapeta-loc-refresh";
  var Account = {
    AREAS,
    /** Where to go after logging in. Only paths inside this app are accepted. */
    nextUrl() {
      const n = new URLSearchParams(location.search).get("next") || "";
      return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
    },
    /** Add to bag, checkout, My Orders and Passport need an account. Sends the customer to log in, then back. */
    requireLogin(next) {
      if (KapeTa.isCustomerIn() && KapeTa.customer()) return true;
      const back = next || location.pathname + location.search;
      location.href = `/login?next=${encodeURIComponent(back)}`;
      return false;
    },
    /** Barangay at a point: { id, raw }. `raw` is what the map called it when it is not one of ours. */
    barangayAt,
    /** Ask the phone or browser for the real position. */
    gps(timeout = 9e3) {
      return new Promise((resolve2, reject) => {
        if (!navigator.geolocation) return reject(new Error("This device cannot share its location."));
        navigator.geolocation.getCurrentPosition(
          (p) => resolve2({ lat: p.coords.latitude, lng: p.coords.longitude }),
          (e) => reject(
            new Error(
              e.code === 1 ? "Location is off for this site. Pick your area below, or allow location in your browser settings." : "We could not find you. Pick your area below instead."
            )
          ),
          { enableHighAccuracy: true, timeout, maximumAge: 6e4 }
        );
      });
    },
    /** When the app opens: keep the saved location fresh, but only if the customer already allowed it. No popups. */
    async refreshLocation() {
      try {
        if (!KapeTa.isCustomerIn() || !KapeTa.customer()) return;
        const last = Number(sessionStorage.getItem(LOC_REFRESH_KEY) || 0);
        if (Date.now() - last < 10 * 60 * 1e3) return;
        const perm = await navigator.permissions?.query({ name: "geolocation" });
        if (perm?.state !== "granted") return;
        sessionStorage.setItem(LOC_REFRESH_KEY, String(Date.now()));
        const pos = await this.gps(6e3);
        const me = KapeTa.customer();
        const moved = KapeTa.kmBetween(me.lat, me.lng, pos.lat, pos.lng);
        if (me.locSource === "gps" && moved != null && moved < 0.1) return;
        const hit = await barangayAt(pos.lat, pos.lng);
        KapeTa.updateCustomer({ lat: pos.lat, lng: pos.lng, area: hit?.raw || me.area || "", locSource: "gps" });
      } catch (_) {
      }
    },
    // ---------- photo: pick from the gallery, then move and zoom inside a circle ----------
    cropPhoto(file) {
      return new Promise((resolve2) => {
        if (!file) return resolve2(null);
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onerror = () => {
          URL.revokeObjectURL(url);
          KapeTa.snack("We could not open that photo. Try a JPG or PNG.");
          resolve2(null);
        };
        img.onload = () => {
          const V = 300;
          const D = V - 12;
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const minS = D / Math.min(iw, ih);
          let t = 0;
          let s = minS;
          let cx = iw / 2;
          let cy = ih / 2;
          const wrap = document.createElement("div");
          wrap.className = "k-crop";
          wrap.innerHTML = `
          <div class="k-crop-card" role="dialog" aria-modal="true" aria-label="Adjust your photo">
            <h2>Adjust your photo</h2>
            <p>Drag to move. Use the slider to zoom.</p>
            <canvas class="k-crop-cv" width="${V}" height="${V}"></canvas>
            <input class="k-crop-zoom" type="range" min="0" max="100" value="0" aria-label="Zoom" />
            <div class="k-crop-actions">
              <button type="button" class="btn btn-ghost" data-crop="cancel">Cancel</button>
              <button type="button" class="btn btn-primary" data-crop="ok">Use photo</button>
            </div>
          </div>`;
          document.body.appendChild(wrap);
          const cv = wrap.querySelector("canvas");
          const ctx = cv.getContext("2d");
          const clamp = () => {
            const half = D / (2 * s);
            cx = Math.min(iw - half, Math.max(half, cx));
            cy = Math.min(ih - half, Math.max(half, cy));
          };
          const draw2 = () => {
            clamp();
            ctx.clearRect(0, 0, V, V);
            ctx.fillStyle = "#111";
            ctx.fillRect(0, 0, V, V);
            ctx.drawImage(img, V / 2 - cx * s, V / 2 - cy * s, iw * s, ih * s);
            ctx.save();
            ctx.fillStyle = "rgba(0,0,0,0.55)";
            ctx.beginPath();
            ctx.rect(0, 0, V, V);
            ctx.arc(V / 2, V / 2, D / 2, 0, Math.PI * 2, true);
            ctx.fill("evenodd");
            ctx.restore();
            ctx.strokeStyle = "rgba(255,255,255,0.9)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(V / 2, V / 2, D / 2, 0, Math.PI * 2);
            ctx.stroke();
          };
          draw2();
          let drag = null;
          cv.onpointerdown = (e) => {
            drag = { x: e.clientX, y: e.clientY };
            cv.setPointerCapture(e.pointerId);
          };
          cv.onpointermove = (e) => {
            if (!drag) return;
            const k = V / cv.getBoundingClientRect().width;
            cx -= (e.clientX - drag.x) * k / s;
            cy -= (e.clientY - drag.y) * k / s;
            drag = { x: e.clientX, y: e.clientY };
            draw2();
          };
          cv.onpointerup = cv.onpointercancel = () => {
            drag = null;
          };
          wrap.querySelector(".k-crop-zoom").oninput = (e) => {
            t = Number(e.target.value) / 100;
            s = minS * (1 + t * 3);
            draw2();
          };
          const done = (value) => {
            URL.revokeObjectURL(url);
            wrap.remove();
            document.removeEventListener("keydown", onKey);
            resolve2(value);
          };
          const onKey = (e) => e.key === "Escape" && done(null);
          document.addEventListener("keydown", onKey);
          wrap.querySelector('[data-crop="cancel"]').onclick = () => done(null);
          wrap.querySelector('[data-crop="ok"]').onclick = () => {
            clamp();
            const half = D / (2 * s);
            const out = document.createElement("canvas");
            out.width = out.height = 400;
            out.getContext("2d").drawImage(img, cx - half, cy - half, half * 2, half * 2, 0, 0, 400, 400);
            done(out.toDataURL("image/jpeg", 0.86));
          };
          wrap.querySelector('button[data-crop="ok"]').focus();
        };
        img.src = url;
      });
    },
    /** Pick a photo from the gallery and crop it. Resolves with a data URL, or null. */
    pickPhoto() {
      return new Promise((resolve2) => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = async () => resolve2(await this.cropPhoto(input.files?.[0]));
        input.click();
      });
    },
    // ---------- shared pieces ----------
    areaOptions(selected = "") {
      const extra = selected && !AREAS.some((a) => a.id === selected) ? [{ id: selected, label: selected }] : [];
      return `<option value="">Choose your barangay</option>${[...AREAS, ...extra].map((a) => `<option value="${esc2(a.id)}" ${a.id === selected ? "selected" : ""}>${esc2(a.label)}</option>`).join("")}`;
    },
    errText(err) {
      return err?.message || "Something went wrong. Please try again.";
    },
    setBusy(btn, busy, text) {
      if (!btn) return;
      if (busy) btn.dataset.label = btn.innerHTML;
      btn.disabled = busy;
      btn.innerHTML = busy ? text : btn.dataset.label || btn.innerHTML;
    },
    /** Show or hide the password. */
    bindEye(root) {
      root.querySelectorAll("[data-eye]").forEach((b) => {
        b.onclick = () => {
          const input = root.querySelector(`#${b.dataset.eye}`);
          if (!input) return;
          const show = input.type === "password";
          input.type = show ? "text" : "password";
          b.textContent = show ? "Hide" : "Show";
        };
      });
    },
    /** Location block: GPS button plus area dropdown. `loc` is kept up to date as { lat, lng, area, source }. */
    locationHtml(loc) {
      return `
      <div class="k-field">
        <p class="field-label">Your location</p>
        <button type="button" class="btn btn-soft btn-block k-locbtn" id="locBtn">${Cx.i("locate")}Use my current location</button>
        <div class="k-locmap-wrap" id="locWrap">
          <div class="k-locmap" id="locMap" aria-label="Map with your pin"></div>
          <span class="k-locmap-hint" id="locHint">Tap the map to drop your pin</span>
        </div>
        <p class="k-fine" id="locStatus" aria-live="polite">${this.locStatusText(loc)}</p>
        <label class="field-label" for="area" style="margin-top:.7rem">Your barangay (auto from the pin, or pick one)</label>
        <select class="input" id="area">${this.areaOptions(loc.area)}</select>
      </div>`;
    },
    locStatusText(loc) {
      if (loc.source === "gps" && !loc.pin) return `Location found \xB7 ${esc2(loc.area || "near you")}`;
      if (loc.pin && loc.area) return `Pin set near ${esc2(loc.area)} \xB7 drag it to fine-tune`;
      if (loc.source === "manual" && loc.area) return `Area set to ${esc2(loc.area)}`;
      return "Caf\xE9s only see how far you are, never your exact spot.";
    },
    /** Leaflet's stylesheet, added once, only on screens that show the small location map. */
    ensureMapCss() {
      if (document.querySelector('link[href*="leaflet"]')) return;
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(l);
    },
    /** The small map under "Use my current location": shows the pin, flies to a new spot, lets the customer fine-tune it. */
    async mountLocationMap(root, loc, onPick) {
      const wrap = root.querySelector("#locWrap");
      const el = root.querySelector("#locMap");
      const hint = root.querySelector("#locHint");
      if (!wrap || !el) return null;
      try {
        this.ensureMapCss();
        await loadVendors(["leaflet"]);
      } catch (_) {
        wrap.hidden = true;
        return null;
      }
      const L = window.L;
      const mobile = !!L.Browser.mobile;
      const map4 = L.map(el, {
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: !mobile,
        // on phones one finger should still scroll the page; tap or drag the pin instead
        touchZoom: "center",
        attributionControl: true
      });
      map4.attributionControl.setPrefix(false);
      L.control.zoom({ position: "topright" }).addTo(map4);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "\xA9 OpenStreetMap" }).addTo(map4);
      const first = loc.lat != null ? [loc.lat, loc.lng] : [MATI_CENTER.lat, MATI_CENTER.lng];
      map4.setView(first, loc.lat != null ? 16 : 13);
      map4.whenReady(() => requestAnimationFrame(() => wrap.classList.add("is-ready")));
      setTimeout(() => map4.invalidateSize(), 250);
      let marker = null;
      const say = (text) => {
        hint.style.opacity = "0";
        setTimeout(() => {
          hint.textContent = text;
          hint.style.opacity = "1";
        }, 160);
      };
      const dropPin = () => {
        const pin = marker?.getElement()?.querySelector(".k-pin");
        if (!pin) return;
        pin.classList.remove("is-wait", "is-drop");
        void pin.offsetWidth;
        pin.classList.add("is-drop");
      };
      const api = {
        map: map4,
        /** Put the pin on loc. mode: 'fly' glides there then drops the pin, 'pan' eases, 'none' just places. */
        show(mode = "fly") {
          if (loc.lat == null) return;
          const ll = [loc.lat, loc.lng];
          if (!marker) {
            marker = L.marker(ll, {
              draggable: true,
              keyboard: false,
              icon: L.divIcon({ className: "k-pinwrap", html: '<span class="k-pin is-wait"><i></i></span>', iconSize: [34, 34], iconAnchor: [17, 32] })
            }).addTo(map4);
            marker.on("dragend", () => {
              const p = marker.getLatLng();
              onPick(p.lat, p.lng, "keep");
            });
          } else marker.setLatLng(ll);
          if (mode === "fly") {
            marker.getElement()?.querySelector(".k-pin")?.classList.add("is-wait");
            let done = false;
            const land = () => {
              if (done) return;
              done = true;
              dropPin();
            };
            map4.once("moveend", land);
            setTimeout(land, 1500);
            map4.flyTo(ll, 16, { duration: 1.1, easeLinearity: 0.25 });
          } else if (mode === "pan") {
            map4.panTo(ll, { animate: true, duration: 0.45 });
            dropPin();
          } else if (mode !== "keep") dropPin();
          say("Drag the pin to fine-tune");
        },
        finding(on) {
          wrap.classList.toggle("is-finding", !!on);
        }
      };
      map4.on("click", (e) => onPick(e.latlng.lat, e.latlng.lng, "pan"));
      if (loc.lat != null) {
        api.show("none");
        say("Drag the pin to fine-tune");
      } else if (mobile) say("Tap the map to drop your pin");
      return api;
    },
    bindLocation(root, loc, onChange) {
      const btn = root.querySelector("#locBtn");
      const sel = root.querySelector("#area");
      const status = root.querySelector("#locStatus");
      let mapApi = null;
      const paint = (mode = "fly") => {
        status.innerHTML = this.locStatusText(loc);
        sel.innerHTML = this.areaOptions(loc.area || "");
        mapApi?.show(mode);
        onChange?.(loc);
      };
      this.mountLocationMap(root, loc, (lat, lng, mode) => {
        loc.lat = lat;
        loc.lng = lng;
        loc.source = "manual";
        loc.pin = true;
        paint(mode);
        barangayAt(lat, lng).then((hit) => {
          if (loc.lat !== lat || loc.lng !== lng) return;
          loc.area = hit?.raw || "";
          paint("keep");
        });
      }).then((api) => {
        mapApi = api;
      });
      btn.onclick = async () => {
        btn.disabled = true;
        btn.innerHTML = `${Cx.i("locate")}Finding you\u2026`;
        mapApi?.finding(true);
        try {
          const pos = await this.gps();
          const hit = await barangayAt(pos.lat, pos.lng);
          loc.lat = pos.lat;
          loc.lng = pos.lng;
          loc.area = hit?.raw || "";
          loc.source = "gps";
          loc.pin = false;
          paint("fly");
        } catch (err) {
          status.textContent = err.message;
        } finally {
          mapApi?.finding(false);
          btn.disabled = false;
          btn.innerHTML = `${Cx.i("locate")}Use my current location`;
        }
      };
      sel.onchange = async () => {
        const name = sel.value;
        if (!name) return;
        loc.area = name;
        loc.source = "manual";
        loc.pin = false;
        const spot = await spotOfBarangay(name);
        loc.lat = spot.lat;
        loc.lng = spot.lng;
        paint("fly");
      };
    },
    /** Terms & Privacy popup. Agree unlocks only after scrolling to the end, then calls onAgree. */
    openTerms(onAgree) {
      const wrap = document.createElement("div");
      wrap.className = "k-crop k-terms-wrap";
      wrap.innerHTML = `
      <div class="k-terms" role="dialog" aria-modal="true" aria-labelledby="ktTitle">
        <div class="k-terms-head">
          <h2 id="ktTitle">Terms &amp; Privacy</h2>
          <p>Please read to the end before you agree.</p>
        </div>
        <div class="k-terms-body" id="ktBody">${TERMS_HTML}</div>
        <div class="k-terms-foot">
          <p class="k-fine" id="ktNote">Scroll to the end to enable Agree</p>
          <button type="button" class="btn btn-primary btn-block" id="ktAgree" disabled>Agree</button>
          <button type="button" class="btn btn-ghost btn-block" id="ktClose">Close</button>
        </div>
      </div>`;
      document.body.appendChild(wrap);
      const body = wrap.querySelector("#ktBody");
      const agree = wrap.querySelector("#ktAgree");
      const note = wrap.querySelector("#ktNote");
      let seen = false;
      const onKey = (e) => e.key === "Escape" && close();
      const close = () => {
        document.removeEventListener("keydown", onKey);
        wrap.remove();
      };
      const check = () => {
        if (seen) return;
        if (body.scrollTop + body.clientHeight >= body.scrollHeight - 12) {
          seen = true;
          agree.disabled = false;
          note.textContent = "You can agree now";
        }
      };
      document.addEventListener("keydown", onKey);
      body.addEventListener("scroll", check);
      agree.onclick = () => {
        if (!seen) return;
        close();
        onAgree();
      };
      wrap.querySelector("#ktClose").onclick = close;
      wrap.onclick = (e) => {
        if (e.target === wrap) close();
      };
      requestAnimationFrame(check);
    },
    // ---------- sign up ----------
    renderSignup(root) {
      const form = { photo: "" };
      const loc = { lat: null, lng: null, area: "", source: "" };
      root.innerHTML = `
      <form class="k-panel k-auth" id="signupForm" novalidate>
        <div class="k-auth-photo">
          <button type="button" class="k-photo-btn" id="photoBtn" aria-label="Add a profile photo">
            <span id="photoPrev">${Cx.i("camera")}</span>
          </button>
          <p>Add your profile photo</p>
        </div>

        <div class="k-two">
          <div class="k-field"><label class="field-label" for="firstName">First name</label><input class="input" id="firstName" autocomplete="given-name" maxlength="40" required /></div>
          <div class="k-field"><label class="field-label" for="lastName">Last name</label><input class="input" id="lastName" autocomplete="family-name" maxlength="40" required /></div>
        </div>
        <div class="k-two is-mi">
          <div class="k-field"><label class="field-label" for="mi">M.I.</label><input class="input" id="mi" maxlength="1" autocomplete="off" placeholder="A" style="text-transform:uppercase" /></div>
          <div class="k-field"><label class="field-label" for="phone">Contact number</label><input class="input" id="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="09xx xxx xxxx" required /></div>
        </div>
        <div class="k-field"><label class="field-label" for="email">Email</label><input class="input" id="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required /></div>
        <div class="k-field">
          <label class="field-label" for="password">Password</label>
          <div class="k-pw"><input class="input" id="password" type="password" autocomplete="new-password" minlength="6" placeholder="At least 6 characters" required /><button type="button" data-eye="password">Show</button></div>
        </div>

        ${this.locationHtml(loc)}
        <div class="k-field"><label class="field-label" for="landmark">Landmark or address note <span class="muted" style="font-weight:500">(optional)</span></label><input class="input" id="landmark" maxlength="120" placeholder="e.g. near the church" /></div>

        <label class="k-check"><input type="checkbox" id="terms" /><span>I agree to the <button type="button" class="k-inline-link" data-terms>Terms &amp; Privacy</button>.</span></label>
        <p class="k-form-err" id="formErr" role="alert" hidden></p>
        <button class="btn btn-primary btn-block btn-lg" type="submit" id="submitBtn">Create account</button>
        <p class="k-fine is-center">Already have an account? <a href="/login${location.search}">Log in</a></p>
      </form>`;
      const $ = (id) => root.querySelector(`#${id}`);
      const err = (msg) => {
        const el = $("formErr");
        el.textContent = msg || "";
        el.hidden = !msg;
      };
      this.bindEye(root);
      this.bindLocation(root, loc, () => err(""));
      root.querySelector("[data-terms]").onclick = () => this.openTerms(() => {
        $("terms").checked = true;
        err("");
      });
      $("terms").onchange = (e) => {
        if (!e.target.checked) return;
        e.target.checked = false;
        this.openTerms(() => {
          $("terms").checked = true;
          err("");
        });
      };
      $("photoBtn").onclick = async () => {
        const data = await this.pickPhoto();
        if (!data) return;
        form.photo = data;
        $("photoBtn").classList.remove("is-missing");
        err("");
        $("photoPrev").innerHTML = `<img src="${data}" alt="Your photo" />`;
      };
      $("signupForm").onsubmit = async (e) => {
        e.preventDefault();
        err("");
        const v = (id) => $(id).value.trim();
        if (!form.photo) {
          $("photoBtn").classList.add("is-missing");
          $("photoBtn").scrollIntoView({ behavior: "smooth", block: "center" });
          return err("Please add a profile photo.");
        }
        if (!v("firstName") || !v("lastName")) return err("Enter your first and last name.");
        if (v("phone").replace(/\D/g, "").length < 10) return err("Enter your contact number (at least 10 digits).");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) return err("Enter a valid email.");
        if ($("password").value.length < 6) return err("Password must be at least 6 characters.");
        if (loc.lat == null) return err('Tap "Use my current location" or pick your area.');
        if (!$("terms").checked) return err("Please agree to the Terms and Privacy Policy.");
        const btn = $("submitBtn");
        this.setBusy(btn, true, "Creating your account\u2026");
        try {
          await Sync.customerRegister({
            firstName: v("firstName"),
            lastName: v("lastName"),
            mi: v("mi"),
            phone: v("phone"),
            email: v("email"),
            password: $("password").value,
            photo: form.photo,
            lat: loc.lat,
            lng: loc.lng,
            area: loc.area,
            locSource: loc.source,
            landmark: v("landmark")
          });
          KapeTa.snack("Welcome to KapeTa!");
          location.href = this.nextUrl();
        } catch (ex) {
          this.setBusy(btn, false);
          err(this.errText(ex));
        }
      };
    },
    // ---------- log in ----------
    renderLogin(root) {
      root.innerHTML = `
      <form class="k-panel k-auth" id="loginForm" novalidate>
        <div class="k-field"><label class="field-label" for="who">Email or contact number</label><input class="input" id="who" autocomplete="username" maxlength="120" required /></div>
        <div class="k-field">
          <label class="field-label" for="password">Password</label>
          <div class="k-pw"><input class="input" id="password" type="password" autocomplete="current-password" required /><button type="button" data-eye="password">Show</button></div>
        </div>
        <p class="k-form-err" id="formErr" role="alert" hidden></p>
        <button class="btn btn-primary btn-block btn-lg" type="submit" id="submitBtn">Log in</button>
        <p class="k-fine is-center">New to KapeTa? <a href="/signup${location.search}">Create an account</a></p>
      </form>`;
      const $ = (id) => root.querySelector(`#${id}`);
      this.bindEye(root);
      $("loginForm").onsubmit = async (e) => {
        e.preventDefault();
        const err = $("formErr");
        err.hidden = true;
        if (!$("who").value.trim() || !$("password").value) {
          err.textContent = "Enter your email (or number) and password.";
          err.hidden = false;
          return;
        }
        const btn = $("submitBtn");
        this.setBusy(btn, true, "Logging in\u2026");
        try {
          await Sync.customerLogin({ email: $("who").value.trim(), password: $("password").value });
          location.href = this.nextUrl();
        } catch (ex) {
          this.setBusy(btn, false);
          err.textContent = this.errText(ex);
          err.hidden = false;
        }
      };
    },
    // ---------- profile ----------
    renderProfile(root) {
      const me = KapeTa.customer();
      if (!me) {
        root.innerHTML = Cx.emptyState({ icon: "user", title: "You are not logged in", text: "Log in to see your profile and orders.", cta: "Log in", href: "/login?next=/profile", suggest: false });
        return;
      }
      const loc = { lat: me.lat, lng: me.lng, area: me.area || "", source: me.locSource || "" };
      const orders = Cx.customerOrders();
      const done = orders.filter((o) => o.status === "completed").length;
      const since2 = me.createdAt ? new Date(me.createdAt).toLocaleDateString(void 0, { month: "long", year: "numeric" }) : "";
      const missing = [!me.photo && "a profile photo", !me.landmark && "a landmark note"].filter(Boolean);
      root.innerHTML = `
      <section class="k-panel k-profile-head">
        <button type="button" class="k-photo-btn is-lg" id="photoBtn" aria-label="Change profile photo">
          <span id="photoPrev">${me.photo ? `<img src="${esc2(me.photo)}" alt="" />` : Cx.i("camera")}</span>
          <b class="k-photo-edit">${Cx.i("camera")}</b>
        </button>
        <div>
          <h2>${esc2(KapeTa.customerFullName(me))}</h2>
          <p>${esc2(me.email)}${since2 ? ` \xB7 Member since ${esc2(since2)}` : ""}</p>
          <p class="k-profile-stats"><span><strong>${orders.length}</strong> orders</span><span><strong>${done}</strong> picked up</span></p>
        </div>
      </section>
      ${missing.length ? `<p class="k-note">${Cx.i("spark")}<span>Add ${missing.join(" and ")} to finish your profile.</span></p>` : ""}

      <form class="k-panel k-auth" id="profileForm" novalidate>
        <h2 class="k-panel-title">Your details</h2>
        <div class="k-two">
          <div class="k-field"><label class="field-label" for="firstName">First name</label><input class="input" id="firstName" maxlength="40" value="${esc2(me.firstName)}" /></div>
          <div class="k-field"><label class="field-label" for="lastName">Last name</label><input class="input" id="lastName" maxlength="40" value="${esc2(me.lastName)}" /></div>
        </div>
        <div class="k-two is-mi">
          <div class="k-field"><label class="field-label" for="mi">M.I.</label><input class="input" id="mi" maxlength="1" value="${esc2(me.mi || "")}" style="text-transform:uppercase" /></div>
          <div class="k-field"><label class="field-label" for="phone">Contact number</label><input class="input" id="phone" type="tel" maxlength="20" value="${esc2(me.phone)}" /></div>
        </div>
        ${this.locationHtml(loc)}
        <div class="k-field"><label class="field-label" for="landmark">Landmark or address note</label><input class="input" id="landmark" maxlength="120" value="${esc2(me.landmark || "")}" /></div>
        <p class="k-form-err" id="formErr" role="alert" hidden></p>
        <button class="btn btn-primary btn-block" type="submit">Save changes</button>
      </form>

      <section class="k-panel k-auth">
        <h2 class="k-panel-title">Password</h2>
        <form id="pwForm" novalidate>
          <div class="k-field"><label class="field-label" for="pwOld">Current password</label><input class="input" id="pwOld" type="password" autocomplete="current-password" /></div>
          <div class="k-field"><label class="field-label" for="pwNew">New password</label><input class="input" id="pwNew" type="password" autocomplete="new-password" placeholder="At least 6 characters" /></div>
          <p class="k-form-err" id="pwErr" role="alert" hidden></p>
          <button class="btn btn-soft btn-block" type="submit" style="margin-top:.9rem">Change password</button>
        </form>
      </section>

      <section class="k-panel k-auth">
        <h2 class="k-panel-title">Account</h2>
        <button class="btn btn-ghost btn-block" type="button" id="logoutBtn">${Cx.i("logout")}Log out</button>
        <button class="k-text-link is-danger" type="button" id="deleteBtn" style="margin-top:.6rem">Delete my account</button>
        <p class="k-fine">Deleting removes your profile and sign-in. Past orders stay with the caf\xE9s as plain records.</p>
      </section>`;
      const $ = (id) => root.querySelector(`#${id}`);
      const err = (id, msg) => {
        const el = $(id);
        el.textContent = msg || "";
        el.hidden = !msg;
      };
      this.bindLocation(root, loc, () => err("formErr", ""));
      $("photoBtn").onclick = async () => {
        const data = await this.pickPhoto();
        if (!data) return;
        KapeTa.updateCustomer({ photo: data });
        $("photoPrev").innerHTML = `<img src="${data}" alt="" />`;
        KapeTa.snack("Photo updated");
      };
      $("profileForm").onsubmit = (e) => {
        e.preventDefault();
        err("formErr", "");
        const v = (id) => $(id).value.trim();
        if (!v("firstName") || !v("lastName")) return err("formErr", "Enter your first and last name.");
        if (v("phone").replace(/\D/g, "").length < 10) return err("formErr", "Enter your contact number (at least 10 digits).");
        if (loc.lat == null) return err("formErr", 'Tap "Use my current location" or pick your area.');
        KapeTa.updateCustomer({
          firstName: v("firstName"),
          lastName: v("lastName"),
          mi: v("mi").toUpperCase().slice(0, 1),
          phone: v("phone"),
          landmark: v("landmark"),
          lat: loc.lat,
          lng: loc.lng,
          area: loc.area,
          locSource: loc.source
        });
        KapeTa.snack("Saved");
        Sync.now();
      };
      $("pwForm").onsubmit = async (e) => {
        e.preventDefault();
        err("pwErr", "");
        if (!$("pwOld").value || $("pwNew").value.length < 6) return err("pwErr", "Enter your current password and a new one (6+ characters).");
        try {
          await Sync.customerPassword({ password: $("pwOld").value, newPassword: $("pwNew").value });
          $("pwOld").value = "";
          $("pwNew").value = "";
          KapeTa.snack("Password changed");
        } catch (ex) {
          err("pwErr", this.errText(ex));
        }
      };
      $("logoutBtn").onclick = async () => {
        await Sync.logout();
        location.href = "/home";
      };
      $("deleteBtn").onclick = async () => {
        const pw = window.prompt("To delete your account, type your password:");
        if (!pw) return;
        try {
          await Sync.customerDelete({ password: pw });
          KapeTa.snack("Account deleted");
          location.href = "/home";
        } catch (ex) {
          KapeTa.snack(this.errText(ex));
        }
      };
    }
  };
  if (typeof window !== "undefined") window.Account = Account;

  // lib/kapeta/owner-ui.ts
  var OwnerUI = {
    href(path) {
      return KapeTa.ownerUrl(path);
    },
    /** Everything a café owner can open. Group titles are only shown in the sidebar. */
    nav: [
      { group: "Daily", items: [
        ["home", "index", "home", "Home"],
        ["counter", "counter", "cash", "Counter"],
        ["orders", "orders", "receipt", "Orders"],
        ["menu", "menu", "grid", "Menu"]
      ] },
      { group: "Insights", items: [
        ["customers", "customers", "users", "Customers"],
        ["reviews", "reviews", "star", "Reviews"],
        ["sales", "sales", "chart", "Sales"]
      ] },
      { group: "Your caf\xE9", items: [
        ["share", "share", "qr", "Caf\xE9 page"],
        ["notices", "announcements", "bell", "Announcements"],
        ["shop", "shop", "sliders", "Settings"]
      ] }
    ],
    /**
     * Partner page frame — same KapeTa look as the customer app (colours, icons, day/night).
     * Everything inside is this one café's workspace.
     *  - Desktop: sidebar (logo, pages, theme, log out) + top bar
     *  - Phone: top bar + bottom tabs; "More" opens the same sidebar as a drawer
     */
    shell(active, { title, subtitle = "", lead = "", content }) {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId());
      const account = shop ? KapeTa.getAccountByShopId(shop.id) : null;
      const open = !!shop?.open;
      const night = Cx.isNight();
      const badge = `<b class="k-badge js-orders-badge" style="display:none"></b>`;
      const noticeBadge = `<b class="k-badge js-notices-badge" style="display:none"></b>`;
      const on = (id) => active === id || id === "counter" && active === "scan" ? "active" : "";
      const link = ([id, path, icon, label], cls = "") => `<a class="${cls} ${on(id)}" href="${this.href(path)}" ${on(id) ? 'aria-current="page"' : ""}>${Cx.i(icon)}<span>${label}</span>${id === "orders" ? badge : ""}${id === "notices" ? noticeBadge : ""}</a>`;
      const tabs = ["home", "counter", "orders", "menu"];
      const flat = this.nav.flatMap((g) => g.items);
      return `
      <div class="pt-app">
        <aside class="pt-side" id="ptSide" aria-label="Partner menu">
          <div class="pt-side-head">
            <a class="k-brand" href="${this.href("index")}" aria-label="KapeTa Partner">
              <span class="k-brand-mark">${KapeTa.brandLogoHtml()}</span>
              <span>KapeTa <small class="pt-brand-tag">Partner</small></span>
            </a>
            <button type="button" class="k-icon-btn pt-close" id="ptClose" aria-label="Close menu">${Cx.i("close")}</button>
          </div>
          <a class="pt-store" href="${this.href("shop")}" aria-label="Store settings">
            ${KapeTa.shopLogoHtml(shop, "lg")}
            <span class="pt-store-text">
              <strong>${KapeTa.escape(shop?.name || "Your caf\xE9")}</strong>
              <small>${account?.storeId ? `Store ID \xB7 ${KapeTa.escape(account.storeId)}` : "Partner"}</small>
            </span>
          </a>
          <nav class="pt-nav" aria-label="Partner">
            ${this.nav.map(
        (g) => `
              <p class="k-label pt-group">${g.group}</p>
              ${g.items.map((n) => link(n)).join("")}`
      ).join("")}
          </nav>
          <div class="pt-side-foot">
            ${shop ? `<a class="pt-preview" href="/shop?id=${encodeURIComponent(shop.id)}&preview=1">${Cx.i("eye")}<span>See what customers see</span></a>` : ""}
            <button type="button" class="pt-preview" data-theme-toggle>${Cx.i(night ? "sun" : "moon")}<span data-theme-label>${night ? "Light mode" : "Dark mode"}</span></button>
            <button type="button" class="pt-preview" data-owner-logout>${Cx.i("logout")}<span>Log out</span></button>
          </div>
        </aside>
        <div class="pt-backdrop" id="ptBackdrop"></div>

        <div class="pt-main">
          <header class="pt-top">
            <button type="button" class="k-icon-btn pt-burger" id="ptBurger" aria-label="Open menu">${Cx.i("menu")}</button>
            <a class="pt-avatar" href="${this.href("shop")}" aria-label="Store settings">${KapeTa.shopLogoHtml(shop)}</a>
            <div class="pt-title">
              <h1>${title}</h1>
              ${subtitle ? `<p>${subtitle}</p>` : ""}
            </div>
            <div class="pt-top-end">
              <span class="k-weather" id="ptWeather" hidden></span>
              <button type="button" class="k-icon-btn" data-theme-toggle aria-label="Switch theme">${Cx.i(night ? "sun" : "moon")}</button>
              <label class="pt-open ${open ? "is-open" : ""}" id="openWrap">
                <span class="pt-open-text"><i></i><b id="openLabel">${open ? "Open" : "Closed"}</b></span>
                <input type="checkbox" class="pt-switch" id="shopOpenToggle" aria-label="Shop is open" ${open ? "checked" : ""} />
              </label>
            </div>
          </header>
          <main class="pt-content owner-content">${lead ? `<p class="pt-lead">${lead}</p>` : ""}${content}</main>
        </div>

        <nav class="k-tabbar pt-tabs" aria-label="Partner">
          ${flat.filter((n) => tabs.includes(n[0])).map((n) => link(n)).join("")}
          <button type="button" class="pt-more" id="ptMore">${Cx.i("menu")}<span>More</span></button>
        </nav>
      </div>
      <div class="snackbar-wrap"></div>`;
    },
    bindShell() {
      const toggle = document.getElementById("shopOpenToggle");
      if (toggle) {
        toggle.onchange = () => {
          const shop = KapeTa.requireOwner();
          if (!shop) return;
          if (toggle.checked) this.openShop(shop);
          else {
            toggle.checked = true;
            this.tryClose(shop);
          }
        };
        if (this._openFn) window.removeEventListener("storage", this._openFn);
        this._openFn = (e) => {
          if (e && e.key && e.key !== "kapeta-store-patch") return;
          const s = KapeTa.shop(KapeTa.getOwnerShopId());
          if (s) this.paintOpen(!!s.open);
        };
        window.addEventListener("storage", this._openFn);
      }
      document.querySelectorAll("[data-owner-logout]").forEach((btn) => {
        btn.addEventListener("click", () => {
          KapeTa.clearOwnerSession();
          location.href = OwnerUI.href("login");
        });
      });
      const side = document.getElementById("ptSide");
      const backdrop = document.getElementById("ptBackdrop");
      const openNav = () => {
        side?.classList.add("show");
        backdrop?.classList.add("show");
      };
      const closeNav = () => {
        side?.classList.remove("show");
        backdrop?.classList.remove("show");
      };
      document.getElementById("ptBurger")?.addEventListener("click", openNav);
      document.getElementById("ptMore")?.addEventListener("click", openNav);
      document.getElementById("ptClose")?.addEventListener("click", closeNav);
      backdrop?.addEventListener("click", closeNav);
      side?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
      const paintTheme = () => {
        const night = Cx.isNight();
        document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
          const ic = b.querySelector(".k-i");
          if (ic) ic.innerHTML = Cx.icons[night ? "sun" : "moon"];
          const tx = b.querySelector("[data-theme-label]");
          if (tx) tx.textContent = night ? "Light mode" : "Dark mode";
        });
      };
      document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
        b.addEventListener("click", () => {
          Cx.toggleTheme();
          paintTheme();
        });
      });
      if (this._themeFn) window.removeEventListener("kapeta:theme", this._themeFn);
      this._themeFn = () => {
        paintTheme();
        window.dispatchEvent(new Event("kapeta:partner-theme"));
      };
      window.addEventListener("kapeta:theme", this._themeFn);
      const chip = document.getElementById("ptWeather");
      if (chip) {
        const paintWx = (w) => {
          if (!w) return;
          chip.innerHTML = `${Cx.i(w.icon)}<strong>${w.temp}\xB0C</strong><span class="k-weather-text">${KapeTa.escape(w.label)}</span>`;
          chip.hidden = false;
        };
        paintWx(Cx.cachedWeather());
        Cx.weather().then(paintWx).catch(() => {
        });
      }
      this.paintNotices();
      this.showAdminNotices();
      this.watchNotices();
      this.startOrderWatch();
      if (!this._touch) this._touch = setInterval(() => KapeTa.touchSession(), 60 * 1e3);
    },
    // ---------- Open / Closed ----------
    /** Show the café as Open or Closed in the top bar, and tell the page (Counter) so it can follow. */
    paintOpen(open) {
      const toggle = document.getElementById("shopOpenToggle");
      if (toggle) toggle.checked = open;
      const label = document.getElementById("openLabel");
      if (label) label.textContent = open ? "Open" : "Closed";
      document.getElementById("openWrap")?.classList.toggle("is-open", open);
      window.dispatchEvent(new CustomEvent("kapeta:shop-open", { detail: { open } }));
    },
    openShop(shop) {
      KapeTa.persistShop(shop.id, { open: true });
      this.paintOpen(true);
      KapeTa.snack("Shop is Open \u2014 customers can order");
    },
    /**
     * What is still unfinished at this café. Sample (DEMO) orders never count.
     * The server checks the same rules, so closing cannot be forced from another device.
     *  - check / preparing / ready must be finished before closing
     *  - toPay (nobody paid yet) is cancelled when the café closes
     */
    unfinished(shopId) {
      const out = { check: [], toPay: [], preparing: [], ready: [] };
      for (const o of KapeTa.ordersForShop(shopId)) {
        if (KapeTa.isDemoOrder(o) || /^DEMO-/.test(String(o.id || ""))) continue;
        if (o.status === "placed") {
          const s = KapeTa.orderPayment(o).status;
          if (s === "review") out.check.push(o);
          else if (s === "paid") out.preparing.push(o);
          else out.toPay.push(o);
        } else if (o.status === "preparing") out.preparing.push(o);
        else if (o.status === "ready") out.ready.push(o);
      }
      out.stuck = [...out.check, ...out.preparing, ...out.ready];
      return out;
    },
    /** Turn the switch Off: first make sure nothing is left unfinished. */
    async tryClose(shop) {
      if (this._closing) return;
      this._closing = true;
      try {
        await Sync.now();
        const list2 = this.unfinished(shop.id);
        if (list2.stuck.length || list2.toPay.length) this.closeModal(shop, list2);
        else await this.finishClose(shop);
      } finally {
        this._closing = false;
      }
    },
    /** Close for real, then confirm the server agreed (it refuses while something is unfinished). */
    async finishClose(shop) {
      KapeTa.persistShop(shop.id, { open: false });
      this.paintOpen(false);
      await Sync.now();
      await new Promise((r) => setTimeout(r, 500));
      await Sync.now();
      const now = KapeTa.shop(shop.id);
      if (now?.open) {
        this.paintOpen(true);
        KapeTa.snack("Could not close yet. Some orders are not finished.");
        this.closeModal(shop, this.unfinished(shop.id));
        return;
      }
      KapeTa.snack("Shop Closed \u2014 hidden from ordering");
    },
    /** "Finish these before you close": the orders that still need the café, each one opens its order. */
    closeModal(shop, list2) {
      document.getElementById("ptCloseShop")?.remove();
      const esc3 = (s) => KapeTa.escape(String(s ?? ""));
      const groups = [
        ["check", "Payment to check", list2.check],
        ["preparing", "Being prepared", list2.preparing],
        ["ready", "Ready, not picked up yet", list2.ready],
        ["toPay", "Waiting to pay", list2.toPay]
      ].filter((g) => g[2].length);
      const row = (o) => `
      <a class="pt-close-row" href="/owner/order?id=${encodeURIComponent(o.id)}">
        <b>${this.queueNo(o) || "\u2013"}</b>
        <span><strong>${esc3(o.customerName || "Customer")}</strong><small>${esc3(o.code)} \xB7 ${KapeTa.peso(o.subtotal || 0)}</small></span>
        <em>Open</em>
      </a>`;
      const blocked = list2.stuck.length > 0;
      const wrap = document.createElement("div");
      wrap.id = "ptCloseShop";
      wrap.className = "pt-reject";
      wrap.innerHTML = `
      <div class="pt-reject-back" data-close></div>
      <div class="pt-reject-card" role="dialog" aria-modal="true" aria-label="Before you close">
        <h2>${blocked ? "Finish these before you close" : "Close the caf\xE9?"}</h2>
        <p>${blocked ? "Some orders still need you. Open each one, then try closing again." : `${list2.toPay.length} order${list2.toPay.length === 1 ? " has" : "s have"} not been paid. ${list2.toPay.length === 1 ? "It" : "They"} will be cancelled and the customer will see that the caf\xE9 closed.`}</p>
        ${groups.map(([id, title, items]) => `
          <p class="pt-mini">${title} \xB7 ${items.length}</p>
          <div class="pt-close-list" data-group="${id}">${items.map(row).join("")}</div>`).join("")}
        ${blocked && list2.toPay.length ? `<p class="pt-note">${list2.toPay.length} unpaid order${list2.toPay.length === 1 ? "" : "s"} will be cancelled when you close.</p>` : ""}
        <div class="pt-reject-actions">
          <button type="button" class="btn btn-ghost" data-close>Stay open</button>
          ${blocked ? `<a class="btn btn-primary" href="${this.href("orders")}">Go to orders</a>` : `<button type="button" class="btn btn-danger-solid" id="ptCloseGo">Close caf\xE9</button>`}
        </div>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelectorAll("[data-close]").forEach((el) => {
        el.onclick = close;
      });
      wrap.querySelector("#ptCloseGo")?.addEventListener("click", async () => {
        close();
        await this.finishClose(shop);
      });
    },
    /**
     * Re-run a page's render when data from another device arrives
     * (new order, customer review, a status change from the other counter...).
     * Skipped while a sheet or dialog is open so nothing jumps under the owner's finger.
     */
    live(fn, keys = ["kapeta-orders", "kapeta-reviews", "kapeta-store-patch"]) {
      if (this._liveFn) {
        window.removeEventListener("storage", this._liveFn);
        window.removeEventListener("kapeta:sync", this._liveSyncFn);
      }
      let timer2 = null;
      const kick = (e) => {
        if (e && e.key && !keys.includes(e.key)) return;
        if (e && e.type === "kapeta:sync") {
          const touched = e.detail?.keys || [];
          if (touched.length && !touched.some((k) => keys.includes(k))) return;
        }
        clearTimeout(timer2);
        timer2 = setTimeout(() => {
          if (document.querySelector(".dialog.show, .sheet.show, .modal.show")) return;
          if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
          try {
            fn();
          } catch (_) {
          }
        }, 80);
      };
      this._liveFn = kick;
      this._liveSyncFn = kick;
      window.addEventListener("storage", this._liveFn);
      window.addEventListener("kapeta:sync", this._liveSyncFn);
    },
    setBadge(count) {
      document.querySelectorAll(".js-orders-badge").forEach((b) => {
        b.textContent = count > 99 ? "99+" : String(count);
        b.style.display = count ? "" : "none";
      });
    },
    /**
     * New customer orders (Placed) → chime, banner, snackbar, Orders badge.
     * Orders already waiting when the page opens are not alerted again.
     */
    startOrderWatch() {
      const shopId = KapeTa.getOwnerShopId();
      if (!shopId) return;
      const SEEN_KEY = "kapeta-seen-orders";
      const placed = () => KapeTa.ordersForShop(shopId).filter((o) => o.status === "placed");
      let seen = null;
      try {
        seen = JSON.parse(sessionStorage.getItem(SEEN_KEY) || "null");
      } catch (_) {
        seen = null;
      }
      if (!Array.isArray(seen)) {
        seen = placed().map((o) => o.id);
        sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
      }
      const ARR_KEY = "kapeta-seen-arrivals";
      const arriving = () => KapeTa.ordersForShop(shopId).filter((o) => o.arrivingAt && !["completed", "cancelled"].includes(o.status));
      let seenArr = null;
      try {
        seenArr = JSON.parse(sessionStorage.getItem(ARR_KEY) || "null");
      } catch (_) {
        seenArr = null;
      }
      if (!Array.isArray(seenArr)) {
        seenArr = arriving().map((o) => o.id);
        sessionStorage.setItem(ARR_KEY, JSON.stringify(seenArr));
      }
      const PROOF_KEY = "kapeta-seen-proofs";
      const proofs = () => KapeTa.ordersForShop(shopId).filter((o) => o.status === "placed" && KapeTa.orderPayment(o).status === "review");
      const proofId = (o) => `${o.id}:${KapeTa.orderPayment(o).proofAt || ""}`;
      let seenProof = null;
      try {
        seenProof = JSON.parse(sessionStorage.getItem(PROOF_KEY) || "null");
      } catch (_) {
        seenProof = null;
      }
      if (!Array.isArray(seenProof)) {
        seenProof = proofs().map(proofId);
        sessionStorage.setItem(PROOF_KEY, JSON.stringify(seenProof));
      }
      const check = () => {
        const waiting = placed();
        this.setBadge(waiting.length);
        const toCheck = proofs().filter((o) => !seenProof.includes(proofId(o)));
        if (toCheck.length) {
          seenProof = [...seenProof, ...toCheck.map(proofId)];
          sessionStorage.setItem(PROOF_KEY, JSON.stringify(seenProof));
          this.alertNewOrder(toCheck[0], toCheck.length, "proof");
          return;
        }
        const fresh = waiting.filter((o) => !seen.includes(o.id));
        if (fresh.length) {
          seen = [...seen, ...fresh.map((o) => o.id)];
          sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
          this.alertNewOrder(fresh[0], fresh.length);
          return;
        }
        const coming = arriving().filter((o) => !seenArr.includes(o.id));
        if (coming.length) {
          seenArr = [...seenArr, ...coming.map((o) => o.id)];
          sessionStorage.setItem(ARR_KEY, JSON.stringify(seenArr));
          this.alertNewOrder(coming[0], coming.length, "arriving");
        }
      };
      check();
      if (this._watchTimer) clearInterval(this._watchTimer);
      this._watchTimer = setInterval(check, 1e3);
      if (this._watchStorage) window.removeEventListener("storage", this._watchStorage);
      this._watchStorage = (e) => {
        if (e.key === "kapeta-orders") check();
      };
      window.addEventListener("storage", this._watchStorage);
    },
    alertNewOrder(order, count = 1, kind = "new") {
      this.chime();
      let box = document.getElementById("newOrderAlert");
      if (!box) {
        box = document.createElement("a");
        box.id = "newOrderAlert";
        box.className = "new-order-alert";
        box.href = this.href("orders");
        document.body.appendChild(box);
      }
      const items = Number(order.itemCount) || (order.lines || []).reduce((s, l) => s + (l.qty || 0), 0);
      const who = KapeTa.escape(order.customerName || "Customer");
      box.innerHTML = kind === "proof" ? `<strong>${count > 1 ? `${count} payments to check` : "Payment to check"} \xB7 ${who}</strong>
           <span>${KapeTa.peso(order.subtotal || 0)} \xB7 Tap to review the screenshot</span>` : kind === "arriving" ? `<strong>${count > 1 ? `${count} customers are` : `${who} is`} on the way</strong>
           <span>Pickup code ${KapeTa.escape(order.code)} \xB7 get the order ready</span>` : `<strong>${count > 1 ? `${count} new orders` : "New order"} \xB7 ${who}</strong>
           <span>${items} item${items === 1 ? "" : "s"} \xB7 ${KapeTa.peso(order.subtotal || 0)} \xB7 Tap to open orders</span>`;
      box.classList.add("show");
      clearTimeout(this._alertTimer);
      this._alertTimer = setTimeout(() => box.classList.remove("show"), 9e3);
      KapeTa.snack(kind === "proof" ? `${order.customerName || "A customer"} sent a payment screenshot` : kind === "arriving" ? `${order.customerName || "A customer"} is on the way` : `New order from ${order.customerName || "customer"}`);
    },
    /** Short two-tone chime. Browsers may block sound until the Partner taps once. */
    chime() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this._audio = this._audio || new Ctx();
        if (this._audio.state === "suspended") this._audio.resume();
        const t0 = this._audio.currentTime;
        [660, 880].forEach((freq, i2) => {
          const start = t0 + i2 * 0.18;
          const osc = this._audio.createOscillator();
          const gain = this._audio.createGain();
          osc.frequency.value = freq;
          osc.connect(gain);
          gain.connect(this._audio.destination);
          gain.gain.setValueAtTime(1e-4, start);
          gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-4, start + 0.16);
          osc.start(start);
          osc.stop(start + 0.18);
        });
      } catch (_) {
      }
    },
    paintNotices() {
      const shopId = KapeTa.getOwnerShopId();
      const n = shopId ? KapeTa.unreadMessagesForShop(shopId).length : 0;
      document.querySelectorAll(".js-notices-badge").forEach((b) => {
        b.textContent = n > 99 ? "99+" : String(n);
        b.style.display = n ? "" : "none";
      });
    },
    /** Keep the badge and the popup in step when a notice arrives while the café is already on a page. */
    watchNotices() {
      if (this._noticeFn) return;
      this._noticeFn = (e) => {
        const key = e?.detail?.keys ? null : e?.key;
        const keys = e?.detail?.keys || (key ? [key] : []);
        if (keys.length && !keys.includes("kapeta-admin-messages")) return;
        this.paintNotices();
        if (document.getElementById("adminNoticeDialog")?.classList.contains("show")) return;
        this.showAdminNotices();
      };
      window.addEventListener("kapeta:sync", this._noticeFn);
      window.addEventListener("storage", this._noticeFn);
    },
    /** One-way Admin notices — popup, and the Announcements page. Partner cannot reply. */
    showAdminNotices() {
      if (location.pathname.startsWith("/owner/announcements")) return;
      const shopId = KapeTa.getOwnerShopId();
      if (!shopId) return;
      const unread = KapeTa.unreadMessagesForShop(shopId);
      if (!unread.length) return;
      let i2 = 0;
      const showNext = () => {
        if (i2 >= unread.length) return;
        const msg = unread[i2];
        let backdrop = document.getElementById("adminNoticeBackdrop");
        let dialog = document.getElementById("adminNoticeDialog");
        if (!backdrop) {
          backdrop = document.createElement("div");
          backdrop.id = "adminNoticeBackdrop";
          backdrop.className = "backdrop show";
          document.body.appendChild(backdrop);
        } else {
          backdrop.classList.add("show");
        }
        if (!dialog) {
          dialog = document.createElement("div");
          dialog.id = "adminNoticeDialog";
          dialog.className = "dialog owner-order-modal show";
          document.body.appendChild(dialog);
        } else {
          dialog.classList.add("show");
        }
        dialog.innerHTML = `
        <p class="muted text-sm" style="margin:0 0 .35rem;font-weight:700">Message from Admin</p>
        <h2 class="display" style="margin:0 0 .5rem;font-size:1.35rem">${KapeTa.escape(msg.title)}</h2>
        <p style="margin:0;white-space:pre-wrap">${KapeTa.escape(msg.body)}</p>
        <p class="muted text-sm" style="margin:.75rem 0 0">${KapeTa.formatWhen(msg.createdAt)} \xB7 No reply needed</p>
        <button type="button" class="btn btn-primary btn-block mt-3" id="adminNoticeOk">Got it</button>`;
        const close = () => {
          KapeTa.markMessageRead(msg.id);
          this.paintNotices();
          dialog.classList.remove("show");
          backdrop.classList.remove("show");
          i2 += 1;
          setTimeout(showNext, 180);
        };
        document.getElementById("adminNoticeOk").onclick = close;
        backdrop.onclick = close;
      };
      setTimeout(showNext, 350);
    },
    statusPill(order) {
      if (order.status === "cancelled") return "pill-danger";
      if (order.status === "completed") return "pill-success";
      if (order.status === "ready") return "pill-go";
      if (order.status === "preparing") return "pill-warn";
      if (order.status === "placed" && KapeTa.orderPayment(order).status === "review") return "pill-go";
      return "pill-soft";
    },
    /** One short line for the payment: "Cash · unpaid", "GCash · check payment", "Paid · Cash". */
    payLabel(order) {
      const p = KapeTa.orderPayment(order);
      const name = KapeTa.payName(p) || (order?.payChoice?.method ? KapeTa.payName(order.payChoice) : "");
      if (p.status === "paid") return name ? `Paid \xB7 ${name}` : "Paid";
      if (order?.status === "cancelled") return name;
      if (p.status === "review") return `${name} \xB7 check payment`;
      if (p.status === "rejected") return `${name} \xB7 not accepted`;
      return `${name || "Payment"} \xB7 unpaid`;
    },
    /** Order status in words that fit the new flow. */
    statusText(order) {
      if (order.status === "placed") {
        const s = KapeTa.orderPayment(order).status;
        if (s === "review") return "Check payment";
        if (s === "rejected") return "Waiting for new screenshot";
        if (s !== "paid") return "Waiting for payment";
      }
      return KapeTa.statusLabel(order.status);
    },
    /** "#14": the order's place in the café's line, or '' while it is not paid yet. */
    queueNo(o) {
      const n = KapeTa.queueNo(o);
      return n ? `#${n}` : "";
    },
    /** How many paid orders are still being made ahead of this one in the same open session. null when it is not in the line. */
    ahead(o) {
      if (!o || !Number(o.orderNo) || o.status !== "preparing") return null;
      return KapeTa.ordersForShop(o.shopId).filter(
        (x) => x.id !== o.id && x.status === "preparing" && !KapeTa.isDemoOrder(x) && Number(x.orderSession) === Number(o.orderSession) && Number(x.orderNo) > 0 && Number(x.orderNo) < Number(o.orderNo)
      ).length;
    },
    /** Small round photo (or initials) of the customer. */
    avatar(o) {
      const photo = o?.cust?.photo;
      const name = String(o?.customerName || "?");
      const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
      return photo ? `<span class="pt-cust-av"><img src="${KapeTa.escape(photo)}" alt="" /></span>` : `<span class="pt-cust-av" aria-hidden="true">${KapeTa.escape(ini)}</span>`;
    },
    /** "Madang · 1.9 km · GPS": only a distance and an area, never the exact spot. */
    distanceTag(o) {
      const c = o?.cust;
      if (!c || c.distanceKm == null) return "";
      const where = c.area ? `${c.area} \xB7 ` : "";
      const how = c.loc === "gps" ? "GPS" : "Area picked";
      return `${KapeTa.escape(where)}${Number(c.distanceKm).toFixed(1)} km away \xB7 ${how}`;
    },
    /** Start value for "How are they paying?" — the customer's pick, if this café still accepts it */
    payInit(shop, order) {
      const acc = KapeTa.shopPayments(shop);
      const c = order?.payChoice || {};
      let method = c.method === "gcash" ? "ewallet" : c.method;
      let provider = c.provider || (c.method === "gcash" ? "GCash" : "");
      const ok = (m) => m === "cash" ? acc.cash : m === "card" ? acc.card : m === "ewallet" ? acc.ewallet : false;
      if (!ok(method)) method = acc.cash ? "cash" : acc.card ? "card" : "ewallet";
      if (method === "ewallet" && !acc.wallets.includes(provider)) provider = acc.wallets[0] || "";
      if (method !== "ewallet") provider = "";
      return { method, provider };
    },
    /** "How are they paying?" with only the modes this café accepts */
    payPickHtml(shop, st) {
      const esc3 = (s) => KapeTa.escape(String(s ?? ""));
      const acc = KapeTa.shopPayments(shop);
      const modes = [["cash", "Cash", acc.cash], ["card", "Card", acc.card], ["ewallet", "E-wallet", acc.ewallet]].filter((m) => m[2]);
      return `
      <div class="pt-payblock">
        <p class="pt-mini">How are they paying?</p>
        <div class="pt-seg" role="radiogroup" aria-label="Payment">
          ${modes.map(([id, label]) => `<button type="button" class="pt-seg-btn ${st.method === id ? "active" : ""}" data-mpay="${id}" role="radio" aria-checked="${st.method === id}">${label}</button>`).join("")}
        </div>
        ${st.method === "ewallet" && acc.wallets.length > 1 ? `
          <div class="pt-seg is-wrap" role="radiogroup" aria-label="E-wallet">
            ${acc.wallets.map((w) => `<button type="button" class="pt-seg-btn ${st.provider === w ? "active" : ""}" data-mwallet="${esc3(w)}" role="radio" aria-checked="${st.provider === w}">${esc3(w)}</button>`).join("")}
          </div>` : ""}
      </div>`;
    },
    bindPayPick(root, shop, st, redraw) {
      const acc = KapeTa.shopPayments(shop);
      root.querySelectorAll("[data-mpay]").forEach((b) => {
        b.onclick = () => {
          st.method = b.dataset.mpay;
          st.provider = st.method === "ewallet" ? st.provider || acc.wallets[0] || "" : "";
          redraw();
        };
      });
      root.querySelectorAll("[data-mwallet]").forEach((b) => {
        b.onclick = () => {
          st.provider = b.dataset.mwallet;
          redraw();
        };
      });
    },
    /** Coffee Passport progress for the customer on this order, with Redeem when the goal is reached */
    passportHtml(shop, order) {
      const esc3 = (s) => KapeTa.escape(String(s ?? ""));
      const pp = KapeTa.shopPassport(shop);
      if (!pp.on || order.source === "counter") return "";
      const key = KapeTa.passportKey(order);
      const n = KapeTa.passportStamps(shop.id, key).length;
      const ready = n >= pp.goal;
      return `
      <div class="pt-pass ${ready ? "is-ready" : ""}">
        <div>
          <strong>Coffee Passport</strong>
          <small>${ready ? `${esc3(pp.reward)} is ready for this customer.` : `${n} of ${pp.goal} orders \xB7 ${esc3(pp.reward)}`}</small>
        </div>
        ${ready ? `<button type="button" class="btn btn-primary btn-sm" data-redeem="${esc3(key)}">Redeem</button>` : ""}
      </div>`;
    },
    bindPassport(root, shop, redraw) {
      root.querySelectorAll("[data-redeem]").forEach((b) => {
        b.onclick = () => {
          try {
            KapeTa.redeemPassport(shop.id, b.dataset.redeem);
            KapeTa.snack(`${KapeTa.shopPassport(shop).reward} given. Passport reset.`);
            redraw();
          } catch (err) {
            KapeTa.snack(err.message || "Could not redeem");
          }
        };
      });
    },
    /** Ask the Admin to remove a review. The review stays visible until the Admin approves. */
    removeReviewSheet(orderId, onDone) {
      document.getElementById("ptReject")?.remove();
      const wrap = document.createElement("div");
      wrap.id = "ptReject";
      wrap.className = "pt-reject";
      wrap.innerHTML = `
      <div class="pt-reject-back" data-close></div>
      <div class="pt-reject-card" role="dialog" aria-modal="true" aria-label="Ask to remove review">
        <h2>Ask to remove this review?</h2>
        <p>The Admin will check it first. Until they approve, customers can still see it. If approved, it is removed for good.</p>
        <textarea class="input" id="ptWhy" maxlength="200" rows="3" placeholder="Why should it be removed? (optional)"></textarea>
        <div class="pt-reject-actions">
          <button type="button" class="btn btn-ghost" data-close>Cancel</button>
          <button type="button" class="btn btn-primary" id="ptWhyGo">Send to Admin</button>
        </div>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelectorAll("[data-close]").forEach((el) => {
        el.onclick = close;
      });
      wrap.querySelector("#ptWhyGo").onclick = () => {
        try {
          KapeTa.requestReviewRemoval(orderId, wrap.querySelector("#ptWhy").value.trim());
          KapeTa.snack("Sent to Admin. It stays visible until they approve.");
          close();
          onDone?.();
        } catch (err) {
          KapeTa.snack(err.message || "Could not send");
        }
      };
    },
    /** An order that is still waiting (not paid yet) can be rejected */
    canReject(order) {
      return !!order && order.status === "placed";
    },
    /** Asks WHY first. The customer sees the reason on their ticket. */
    rejectSheet(order, onDone) {
      document.getElementById("ptReject")?.remove();
      const esc3 = (s) => KapeTa.escape(String(s ?? ""));
      const wrap = document.createElement("div");
      wrap.id = "ptReject";
      wrap.className = "pt-reject";
      wrap.innerHTML = `
      <div class="pt-reject-back" data-close></div>
      <div class="pt-reject-card" role="dialog" aria-modal="true" aria-label="Reject order">
        <h2>Reject this order?</h2>
        <p>${esc3(order.customerName)} \xB7 ${esc3(order.code)}. Pick a reason. The customer will see it on their order.</p>
        <div class="pt-reasons">
          ${KapeTa.cancelReasons.map((r) => `
            <label class="pt-reason">
              <input type="radio" name="ptReason" value="${esc3(r)}" />
              <span>${esc3(r)}</span>
            </label>`).join("")}
        </div>
        <textarea class="input" id="ptReasonText" maxlength="120" rows="2" placeholder="Tell the customer why (optional)" hidden></textarea>
        <div class="pt-reject-actions">
          <button type="button" class="btn btn-ghost" data-close>Keep order</button>
          <button type="button" class="btn btn-danger-solid" id="ptRejectGo" disabled>Reject order</button>
        </div>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelectorAll("[data-close]").forEach((el) => {
        el.onclick = close;
      });
      const go = wrap.querySelector("#ptRejectGo");
      const text = wrap.querySelector("#ptReasonText");
      wrap.querySelectorAll('input[name="ptReason"]').forEach((r) => {
        r.onchange = () => {
          go.disabled = false;
          text.hidden = r.value !== "Others";
          if (!text.hidden) text.focus();
        };
      });
      go.onclick = () => {
        const picked = wrap.querySelector('input[name="ptReason"]:checked')?.value;
        if (!picked) return;
        const reason = picked === "Others" ? text.value.trim() || "Others" : picked;
        try {
          KapeTa.cancelOrderByShop(order.id, reason);
          KapeTa.snack("Order rejected. The customer can see why.");
          close();
          onDone?.();
        } catch (err) {
          KapeTa.snack(err.message || "Could not reject");
        }
      };
    },
    /** Asks WHY an e-wallet screenshot is turned down. The customer sees it and can send another. */
    paymentRejectSheet(order, onDone) {
      document.getElementById("ptReject")?.remove();
      const esc3 = (s) => KapeTa.escape(String(s ?? ""));
      const wrap = document.createElement("div");
      wrap.id = "ptReject";
      wrap.className = "pt-reject";
      wrap.innerHTML = `
      <div class="pt-reject-back" data-close></div>
      <div class="pt-reject-card" role="dialog" aria-modal="true" aria-label="Turn down payment">
        <h2>Turn down this payment?</h2>
        <p>${esc3(order.customerName)} \xB7 ${esc3(order.code)}. They will see the reason and can send another screenshot.</p>
        <div class="pt-reasons">
          ${KapeTa.paymentRejectReasons.map((r) => `
            <label class="pt-reason"><input type="radio" name="ptReason" value="${esc3(r)}" /><span>${esc3(r)}</span></label>`).join("")}
        </div>
        <textarea class="input" id="ptReasonText" maxlength="120" rows="2" placeholder="Tell the customer why (optional)" hidden></textarea>
        <div class="pt-reject-actions">
          <button type="button" class="btn btn-ghost" data-close>Back</button>
          <button type="button" class="btn btn-danger-solid" id="ptRejectGo" disabled>Turn down</button>
        </div>
      </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelectorAll("[data-close]").forEach((el) => {
        el.onclick = close;
      });
      const go = wrap.querySelector("#ptRejectGo");
      const text = wrap.querySelector("#ptReasonText");
      wrap.querySelectorAll('input[name="ptReason"]').forEach((r) => {
        r.onchange = () => {
          go.disabled = false;
          text.hidden = r.value !== "Others";
          if (!text.hidden) text.focus();
        };
      });
      go.onclick = () => {
        const picked = wrap.querySelector('input[name="ptReason"]:checked')?.value;
        if (!picked) return;
        const reason = picked === "Others" ? text.value.trim() || "Others" : picked;
        try {
          KapeTa.rejectPayment(order.id, reason);
          KapeTa.snack("Payment turned down. The customer can send another.");
          close();
          onDone?.();
        } catch (err) {
          KapeTa.snack(err.message || "Could not turn down");
        }
      };
    },
    /** "5 min ago", "just now" */
    ago(iso) {
      const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
      if (mins < 1) return "just now";
      if (mins < 60) return `${mins} min ago`;
      const h = Math.round(mins / 60);
      return h < 24 ? `${h} hr ago` : KapeTa.formatWhen(iso);
    },
    /** One tidy order row used on Home and Orders. */
    orderRow(o) {
      const n = Number(o.itemCount) || (o.lines || []).reduce((s, l) => s + (l.qty || 0), 0);
      const tags = [];
      if (o.arrivingAt && !["completed", "cancelled"].includes(o.status)) {
        tags.push(`<span class="pt-tag is-go">On the way \xB7 ${this.ago(o.arrivingAt)}</span>`);
      }
      const pay = this.payLabel(o);
      const payState = KapeTa.orderPayment(o).status;
      if (pay) tags.push(`<span class="pt-tag ${payState === "review" ? "is-go" : payState === "paid" ? "" : o.status === "placed" ? "is-warn" : ""}">${pay}</span>`);
      const dist = this.distanceTag(o);
      if (dist && !["completed", "cancelled"].includes(o.status)) tags.push(`<span class="pt-tag">${dist}</span>`);
      if (o.note) tags.push(`<span class="pt-tag is-warn">Has note</span>`);
      const no = this.queueNo(o);
      return `
      <a class="pt-order" href="/owner/order?id=${encodeURIComponent(o.id)}">
        <span class="pt-order-code ${no ? "has-no" : ""}">${no ? `<b>${no}</b><small>${KapeTa.escape(o.code)}</small>` : KapeTa.escape(o.code)}</span>
        <span class="pt-order-main">
          <strong class="pt-order-who">${this.avatar(o)}${KapeTa.escape(o.customerName || "Customer")}</strong>
          <span>${n} item${n === 1 ? "" : "s"} \xB7 ${this.ago(o.createdAt)}</span>
        </span>
        <span class="pt-order-side">
          <b>${KapeTa.peso(o.subtotal || 0)}</b>
          <span class="pill ${this.statusPill(o)}">${this.statusText(o)}</span>
        </span>
        ${tags.length ? `<span class="pt-order-foot">${tags.join("")}</span>` : ""}
      </a>`;
    },
    backBtn(label = "Back", { id = "backBtn", extraClass = "" } = {}) {
      return `<button type="button" class="back-btn ${extraClass}" id="${id}">${Icons.back}<span>${label}</span></button>`;
    }
  };
  if (typeof window !== "undefined") window.OwnerUI = OwnerUI;

  // lib/kapeta/admin-ui.ts
  var AdminUI = {
    href(path) {
      return KapeTa.adminUrl(path);
    },
    shell(active, { title, subtitle = "", content }) {
      const stats = KapeTa.adminStats();
      const pending2 = stats.pending || 0;
      const recoveryPending = KapeTa.listPendingRecoveries().length;
      const reviewAsks = KapeTa.pendingReviewRemovals().length;
      const is = (key) => {
        if (key === "shops") return active === "shops" || active === "shop";
        return active === key;
      };
      const link = (key, href, icon, label, badge) => `
      <a class="${is(key) ? "active" : ""}" href="${this.href(href)}">
        ${icon}<span>${label}</span>
        ${badge ? `<span class="admin-nav-badge">${badge}</span>` : ""}
      </a>`;
      return `
      <div class="admin-app">
        <aside class="admin-sidebar" id="adminSidebar">
          <div class="admin-brand">
            <div class="brand-mark" style="width:2rem;height:2rem">${KapeTa.brandLogoHtml()}</div>
            <div>
              <div class="admin-brand-name">Admin</div>
              <div class="admin-brand-sub">KapeTa</div>
            </div>
          </div>
          <nav class="admin-nav">
            <p class="admin-nav-label">Watch</p>
            ${link("home", "index", Icons.home, "Home")}
            ${link("shops", "shops", Icons.store, "Shops")}
            ${link("orders", "orders", Icons.receipt, "Orders")}
            ${link("map", "map", Icons.map, "Map")}
            ${link("reports", "reports", Icons.sales, "Reports")}
            ${link("activity", "activity", Icons.search, "Activity")}
            <p class="admin-nav-label">For partners</p>
            ${link("approvals", "approvals", Icons.clock, "Approvals", pending2 || "")}
            ${link("announcements", "announcements", Icons.bag, "Announcements")}
            ${link("reviews", "reviews", Icons.star, "Reviews", reviewAsks || "")}
            ${link("recovery", "recovery", Icons.key, "Recovery", recoveryPending || "")}
            <p class="admin-nav-label">Account</p>
            ${link("accounts", "accounts", Icons.grid, "Accounts")}
            ${link("settings", "settings", Icons.star, "Settings")}
          </nav>
          <button type="button" class="admin-logout" id="adminLogout">${Icons.logout}<span>Log out</span></button>
        </aside>
        <div class="admin-main">
          <header class="admin-top">
            <button type="button" class="owner-menu-btn admin-menu-btn" id="adminMenuBtn" aria-label="Menu">${Icons.menu}</button>
            <div>
              <h1>${title}</h1>
              ${subtitle ? `<p class="muted text-sm" style="margin:0">${subtitle}</p>` : ""}
            </div>
          </header>
          <div class="admin-content">${content}</div>
        </div>
        <div class="admin-backdrop" id="adminBackdrop"></div>
      </div>
      <div class="snackbar-wrap"></div>`;
    },
    bindShell() {
      document.getElementById("adminLogout")?.addEventListener("click", () => {
        KapeTa.logoutAdmin();
        location.href = "/admin/login";
      });
      const sidebar = document.getElementById("adminSidebar");
      const backdrop = document.getElementById("adminBackdrop");
      document.getElementById("adminMenuBtn")?.addEventListener("click", () => {
        sidebar?.classList.add("show");
        backdrop?.classList.add("show");
      });
      backdrop?.addEventListener("click", () => {
        sidebar?.classList.remove("show");
        backdrop?.classList.remove("show");
      });
    },
    accountPill(status) {
      if (status === "approved") return "pill-go";
      if (status === "rejected") return "pill-danger";
      if (status === "pending") return "pill-warn";
      return "pill-soft";
    }
  };
  if (typeof window !== "undefined") window.AdminUI = AdminUI;

  // lib/kapeta/more.ts
  var opened = /* @__PURE__ */ new Set();
  var More = {
    /** Slice a list. `key` should include the filter, e.g. `orders:history`. */
    take(key, items, limit = 10) {
      const isOpen = opened.has(key);
      const over = Math.max(0, items.length - limit);
      return {
        items: isOpen ? items : items.slice(0, limit),
        hidden: isOpen ? 0 : over,
        canCollapse: isOpen && over > 0,
        key
      };
    },
    /** The button under the list ('' when everything already fits) */
    html(page, noun = "") {
      if (page.hidden) {
        return `<div class="see-more-wrap"><button type="button" class="see-more" data-more="${page.key}" aria-expanded="false">See more (${page.hidden}${noun ? ` ${noun}` : ""})</button></div>`;
      }
      if (page.canCollapse) {
        return `<div class="see-more-wrap"><button type="button" class="see-more" data-more="${page.key}" aria-expanded="true">See less</button></div>`;
      }
      return "";
    },
    /** Wire the buttons. `redraw` re-renders the page; scroll position is kept. */
    bind(root, redraw) {
      root.querySelectorAll("[data-more]").forEach((btn) => {
        btn.onclick = () => {
          const key = btn.dataset.more;
          const y = window.scrollY;
          if (opened.has(key)) opened.delete(key);
          else opened.add(key);
          redraw();
          window.scrollTo(0, y);
        };
      });
    }
  };

  // lib/kapeta/ask.ts
  var LANG_OPTIONS = [
    { id: "auto", label: "Auto" },
    { id: "en", label: "English" },
    { id: "tl", label: "Tagalog" },
    { id: "bis", label: "Bisaya" }
  ];
  var LANG_LABEL = { en: "English", tl: "Tagalog", bis: "Bisaya" };
  var MARKERS = {
    en: /\b(the|what|which|is|are|do|does|you|have|cold|hot|cheap|near|coffee|latte|want|can|i|me|open|closed|price|how|much|recommend|please|any|something|drink)\b/gi,
    tl: /\b(ano|saan|po|opo|mura|malapit|masarap|mainit|malamig|ngayon|gusto|kailangan|paano|bakit|hindi|walang|sana|salamat|meron|may|ang|ng|lang|ba|kape|bukas|sarado|tulong|akin)\b/gi,
    bis: /\b(unsa|naa|asa|nako|nimo|kaayo|palihug|palihog|dili|ug|diay|init|bugnaw|barato|duol|nindot|karon|ako|imo|tabang|abli|sira|ayaw|ngano|unsaon|kog|mao|gani)\b/gi
  };
  function detectLang(text) {
    const scores = Object.keys(MARKERS).map((l) => [l, (text.match(MARKERS[l]) || []).length]);
    scores.sort((a, b) => b[1] - a[1]);
    if (!scores[0][1] || scores[0][1] === scores[1][1]) return "";
    return scores[0][0];
  }
  var INTENTS = [
    ["noncoffee", /\b(non-?coffee|matcha|tea|choco\w*|hindi kape|dili kape)\b/i],
    ["pastry", /\b(pastr\w*|bread|snack\w*|tinapay|merienda|meryenda|pan|croissant\w*|cookie\w*|muffin\w*)\b/i],
    ["iced", /\b(iced|cold|frapp\w*|malamig|bugnaw|tugnaw)\b/i],
    ["hot", /\b(hot|mainit|init)\b/i],
    ["budget", /\b(cheap|budget|mura|barato|tipid|under|ubos|pababa)\b/i],
    ["near", /\b(near|nearby|closest|malapit|duol|dool)\b/i]
  ];
  var CHIPS = [
    { id: "iced", label: { en: "Iced", tl: "Malamig", bis: "Bugnaw" } },
    { id: "hot", label: { en: "Hot", tl: "Mainit", bis: "Init" } },
    { id: "budget", label: { en: "Under \u20B1120", tl: "Mura, \u20B1120 pababa", bis: "Barato, ubos \u20B1120" } },
    { id: "near", label: { en: "Closest to me", tl: "Malapit sa akin", bis: "Duol nako" } },
    { id: "pastry", label: { en: "Pastry", tl: "Tinapay", bis: "Pan" } },
    { id: "noncoffee", label: { en: "Non-coffee", tl: "Hindi kape", bis: "Dili kape" } }
  ];
  var T = {
    en: {
      sub: "Your coffee buddy in KapeTa",
      placeholder: "Chika about your mood, craving, or ask for coffee picks\u2026",
      send: "Send",
      clear: "Clear chat",
      offline: "Offline mode",
      found: (n) => `Offline mode: ${n} ${n === 1 ? "pick" : "picks"} from caf\xE9s open now, closest first.`,
      none: "Nothing matches at caf\xE9s open now. Try Iced, Hot, or a caf\xE9 name.",
      limited: "Too many questions for now. Please wait a few minutes.",
      error: "Something went wrong. Please try again.",
      detected: "Detected",
      greeting: "Hey! I'm HUSSHUSS KT, your coffee buddy here on KapeTa. How's your day going? Tell me your mood, budget, or craving and I'll match you with the right drink and caf\xE9."
    },
    tl: {
      sub: "Ang coffee buddy mo sa KapeTa",
      placeholder: "Chika tayo! Sabihin ang mood, craving, o hanap mong kape\u2026",
      send: "Ipadala",
      clear: "Burahin ang chat",
      offline: "Offline mode",
      found: (n) => `Offline mode: ${n} na pagpipilian mula sa mga caf\xE9 na bukas ngayon, pinakamalapit muna.`,
      none: "Walang tugma sa mga caf\xE9 na bukas ngayon. Subukan ang Malamig, Mainit, o pangalan ng caf\xE9.",
      limited: "Sobra na ang tanong ngayon. Maghintay ng ilang minuto.",
      error: "May problema. Subukan ulit.",
      detected: "Natukoy",
      greeting: "Uy, kumusta! Ako si HUSSHUSS KT, ang coffee buddy mo sa KapeTa. Chika muna \u2014 kumusta araw mo? Sabihin mo lang ang mood o craving mo, hanapan kita ng bagay na kape at caf\xE9."
    },
    bis: {
      sub: "Imong coffee buddy sa KapeTa",
      placeholder: "Chika ta! Ingna ko sa imong mood, craving, o gusto nga kape\u2026",
      send: "Ipadala",
      clear: "Hawani ang chat",
      offline: "Offline mode",
      found: (n) => `Offline mode: ${n} ka pilian gikan sa mga caf\xE9 nga abli karon, pinakaduol una.`,
      none: "Way nakit-an sa mga caf\xE9 nga abli karon. Sulayi ang Bugnaw, Init, o ngalan sa caf\xE9.",
      limited: "Daghan kaayo ang pangutana karon. Hulat og pipila ka minuto.",
      error: "Naay problema. Sulayi usab.",
      detected: "Nakit-an",
      greeting: "Uy, kumusta man! Ako si HUSSHUSS KT, imong coffee buddy diri sa KapeTa. Chika ta \u2014 unsa imong vibe karon, init ba, kapoy, o nag-crave og tam-is? Ingna lang ko para pangitaan tika og lami nga kape ug caf\xE9."
    }
  };
  function offlineAnswer(text, lang) {
    const hit = INTENTS.find(([, re]) => re.test(text));
    const pick = hit ? hit[0] : "";
    const rows = Cx.ask({ pick, text: pick ? "" : text });
    const picks = rows.map((r) => ({ shopId: r.shop.id, productId: r.product.id }));
    return { text: picks.length ? T[lang].found(picks.length) : T[lang].none, picks };
  }
  async function askHUSSHUSS(history, lang) {
    const last = [...history].reverse().find((m) => m.role === "user")?.text || "";
    const detected = detectLang(last);
    const effective = lang === "auto" ? detected || "en" : lang;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lang,
          detected,
          messages: history.slice(-10).map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.text }))
        })
      });
      if (res.status === 429) return { text: T[effective].limited, picks: [], offline: false };
      if (res.ok) {
        const data = await res.json();
        if (!data.fallback && typeof data.text === "string") {
          return { text: data.text, picks: Array.isArray(data.picks) ? data.picks : [], offline: false };
        }
      }
    } catch (_) {
    }
    return { ...offlineAnswer(last, effective), offline: true };
  }
  function resolvePick(p) {
    const shop = KapeTa.sortedShops().find((s) => s.id === p.shopId);
    if (!shop) return null;
    const product = KapeTa.productsOf(shop.id).find((x) => x.id === p.productId);
    if (!product) return null;
    const sizes = KapeTa.orderableSizes(product);
    if (!sizes.length) return null;
    return { shop, product, price: Math.min(...sizes.map((s) => Number(s.price) || 0)) };
  }

  // php/public/js/kapeta/_entry.js
  window.KapeTa = KapeTa;
  window.Icons = Icons;
  window.Sync = Sync;
  window.Cx = Cx;
  window.CxIcons = ICONS;
  window.Account = Account;
  window.OwnerUI = OwnerUI;
  window.AdminUI = AdminUI;
  window.More = More;
  window.askHUSSHUSS = askHUSSHUSS;
  window.resolvePick = resolvePick;
  window.detectLang = detectLang;
  window.CHIPS = CHIPS;
  window.T = T;
  window.LANG_OPTIONS = LANG_OPTIONS;
  window.LANG_LABEL = LANG_LABEL;
  window.Ask = { askHUSSHUSS, resolvePick, detectLang, CHIPS, T, LANG_OPTIONS, LANG_LABEL };
})();
/*! Bundled license information:

@kurkle/color/dist/color.esm.js:
  (*!
   * @kurkle/color v0.6.6
   * https://github.com/kurkle/color#readme
   * (c) 2026 Jukka Kurkela
   * Released under the MIT License
   *)

chart.js/dist/chunks/helpers.dataset.js:
chart.js/dist/chart.js:
  (*!
   * Chart.js v4.6.2
   * https://www.chartjs.org
   * (c) 2026 Chart.js Contributors
   * Released under the MIT License
   *)
*/
