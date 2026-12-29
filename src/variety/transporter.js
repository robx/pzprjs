//
// transporter.js
//

(function(pidlist, classbase) {
	if (typeof module === "object" && module.exports) {
		module.exports = [pidlist, classbase];
	} else {
		pzpr.classmgr.makeCustom(pidlist, classbase);
	}
})(["transporter"], {
	MouseEvent: {
		use: true,
		inputModes: {
			edit: ["number", "letter", "letter-", "empty", "clear", "info-line"],
			play: ["line", "peke", "diraux", "info-line"]
		},
		mouseinput_other: function() {
			if (this.inputMode.indexOf("letter") === 0 && this.mousestart) {
				this.inputqchar();
			}
		},

		inputqchar: function() {
			var cell = this.getcell();
			if (cell.isnull) {
				return;
			}

			if (cell !== this.cursor.getc()) {
				this.setcursor(cell);
			} else {
				var val = cell.qchar;
				if (this.btn === "left") {
					val = val < 52 ? val + 1 : 0;
				} else {
					val = val > 0 ? val - 1 : 52;
				}
				cell.setQchar(val);
				cell.draw();
			}
		},

		mouseinputAutoEdit: function() {
			if (this.mouseend) {
				this.inputEdit_end();
				return;
			}

			var cell = this.getcell();

			if (this.mousestart) {
				this.inputEdit_first();
			} else if (this.draggingSG && !cell.isnull && this.inputData === 11) {
				this.board.startpos.input(cell);
			} else {
				this.inputqnum();
			}
		},
		inputEdit_first: function() {
			var pos = this.getcell(),
				bd = this.board;
			// startposの上ならstartpos移動ルーチンへ移行
			if (bd.startpos.equals(pos)) {
				this.inputData = 11;
				this.draggingSG = true;
				return;
			}

			var bd = this.board,
				bx = this.inputPoint.bx,
				by = this.inputPoint.by,
				rect = bd.capacity.rect;
			if (
				bx >= rect.bx1 &&
				bx <= rect.bx2 &&
				by >= rect.by1 &&
				by <= rect.by2
			) {
				if (this.cursor.by >= bd.minby) {
					var pos = new this.klass.Address(bd.maxbx - 1, -1);
					this.setcursor(pos);
					return;
				}

				var val = this.getNewNumber(bd.capacity, bd.capacity.count);
				if (val === null) {
					return;
				}
				bd.capacity.set(val);
				this.mousereset();
			} else {
				this.inputqnum();
			}
		},
		inputEdit_end: function() {
			var cell = this.getcell();
			if (cell.isnull) {
				return;
			}

			if (this.notInputted()) {
				if (cell !== this.cursor.getc()) {
					this.setcursor(cell);
				} else if (!this.draggingSG) {
					this.inputqnum();
				}
			}
			if (this.draggingSG) {
				this.draggingSG = false;

				var start = this.board.startpos.getc();
				this.puzzle.opemgr.chainflag = true;
				start.setQues(0);
				start.setQchar(0);
				start.setQnum(-1);

				cell.draw();
			}
		},

		autoplay_func: "lineDir",
		mouseinput_clear: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}
			cell.setQnum(-1);
			cell.setQues(0);
			cell.setQchar(0);
			cell.draw();
		}
	},

	//---------------------------------------------------------
	// 盤面管理系
	Cell: {
		numberAsObject: true,
		disInputHatena: true,
		maxnum: 99,
		noLP: function() {
			return this.isEmpty();
		},
		prehook: {
			qnum: function(num) {
				return num === 0 || (num > 0 && this.board.startpos.equals(this));
			},
			qchar: function(num) {
				return num && this.board.startpos.equals(this);
			},
			ques: function(num) {
				return num && this.board.startpos.equals(this);
			}
		},
		setValid: function(val) {
			this.setQchar(0);
			this.common.setValid.call(this, val);
		}
	},

	KeyEvent: {
		enablemake: true,

		keyinput: function(ca) {
			if (this.cursor.by >= this.board.minby) {
				this.key_inputqnum(ca);
			} else {
				this.key_inputqnum_transporter(ca);
			}
		},
		key_inputqnum: function(ca) {
			var cell = this.cursor.getc();
			if (cell.isnull) {
				return;
			}

			var qn = cell.qnum;
			if (ca === "BS" && cell.qchar) {
				cell.setQchar(0);
			} else if (ca === "BS" || ("0" <= ca && ca <= "9")) {
				var val = this.getNewNumber(cell, ca, qn);
				if (val === null) {
					return;
				}
				cell.setQnum(val);
			} else if (ca.length === 1 && "a" <= ca && ca <= "z") {
				var num = parseInt(ca, 36) - 10;
				var canum = cell.qchar;
				if ((canum - 1) % 26 === num && canum > 0 && canum <= 26) {
					cell.setQchar(canum + 26);
				} else if ((canum - 1) % 26 === num) {
					cell.setQchar(0);
				} else {
					cell.setQchar(num + 1);
				}
			} else if (ca === " ") {
				cell.setQnum(-1);
				cell.setQchar(0);
			} else if (ca === "-") {
				cell.setQnum(-1);
			} else {
				return;
			}

			this.prev = cell;
			this.cursor.draw();
		},
		key_inputqnum_transporter: function(ca) {
			var bd = this.puzzle.board;
			var val = this.getNewNumber(bd.capacity, ca, bd.capacity.count);
			if (val === null) {
				return;
			}
			bd.capacity.set(val);
			this.prev = bd.capacity;
		}
	},

	TargetCursor: {
		hasIndicator: true,

		draw: function() {
			if (this.by >= this.board.minby) {
				this.common.draw.call(this);
			} else {
				this.board.capacity.draw();
			}
		}
	},

	Border: {
		enableLineNG: true,
		isQuesBorder: function() {
			return this.sidecell[0].isEmpty() || this.sidecell[1].isEmpty();
		}
	},
	Board: {
		hasborder: 1,
		capacity: null,
		startpos: null,

		createExtraObject: function() {
			this.startpos = new this.klass.StartAddress(1, 1);
			this.capacity = new this.klass.Capacity(1);
		},
		initExtraObject: function(col, row) {
			this.capacity.init(1);
			this.disableInfo();
			this.startpos.init(1, 1);
			this.enableInfo();
		}
	},
	BoardExec: {
		posinfo: {},
		adjustBoardData: function(key, d) {
			var bd = this.board;
			bd.isStale = true;

			this.posinfo_start = this.getAfterPos(key, d, bd.startpos.getc());
		},
		adjustBoardData2: function(key, d) {
			var bd = this.board,
				opemgr = this.puzzle.opemgr;
			var info = this.posinfo_start,
				isrec;

			isrec =
				key & this.REDUCE && info.isdel && !opemgr.undoExec && !opemgr.redoExec;
			if (isrec) {
				opemgr.forceRecord = true;
			}
			bd.startpos.set(info.pos.getc());
			if (isrec) {
				opemgr.forceRecord = false;
			}
		}
	},

	AreaRoomGraph: {
		enabled: true
	},

	Capacity: {
		count: 1,
		rect: null,
		initialize: function(val) {
			this.count = val;
			this.rect = {
				bx1: -1,
				by1: -1,
				bx2: -1,
				by2: -1
			};
		},
		init: function(val) {
			this.count = val;
			var bd = this.puzzle.board;
			this.rect = {
				bx1: bd.maxbx - 3.15,
				by1: -1.8,
				bx2: bd.maxbx,
				by2: -0.2
			};
		},
		set: function(val) {
			if (val <= 0) {
				val = 1;
			}
			if (this.count !== val) {
				this.addOpe(this.count, val);
				this.count = val;
				this.draw();
			}
		},
		getmaxnum: function() {
			return 99;
		},
		getminnum: function() {
			return 1;
		},
		addOpe: function(old, num) {
			this.puzzle.opemgr.add(new this.klass.CapacityOperation(old, num));
		},
		draw: function() {
			this.puzzle.painter.paintRange(
				this.board.minbx,
				-1,
				this.board.maxbx,
				-1
			);
		}
	},
	"CapacityOperation:Operation": {
		type: "capacity",
		setData: function(old, num) {
			this.old = old;
			this.num = num;
		},
		decode: function(strs) {
			if (strs[0] !== "AS") {
				return false;
			}
			this.old = +strs[1];
			this.num = +strs[2];
			return true;
		},
		toString: function() {
			return ["AS", this.old, this.num].join(",");
		},
		undo: function() {
			this.exec(this.old);
		},
		redo: function() {
			this.exec(this.num);
		},
		exec: function(num) {
			this.board.capacity.set(num);
		}
	},
	LineGraph: {
		enabled: true
	},
	OperationManager: {
		addExtraOperation: function() {
			this.operationlist.push(this.klass.CapacityOperation);
		}
	},
	//---------------------------------------------------------
	// 画像表示系
	Graphic: {
		gridcolor_type: "DLIGHT",

		enablebcolor: true,
		irowake: true,

		shadecolor: "rgb(80, 80, 80)",

		trialbcolor: this.bcolor,
		numbercolor_func: "qnum",

		paint: function() {
			this.drawBGCells();

			this.drawDashedGrid();
			this.drawQuesBorders();

			this.drawStartpoint();
			this.drawLines();

			this.drawCellSquare();
			this.drawPackageNumbers();
			this.drawCircledNumbers();

			this.drawPekes();
			this.drawBorderAuxDir();

			this.drawCapacity();
			this.drawChassis();
			this.drawCursor_transporter();
		},
		drawPackageNumbers: function() {
			this.vinc("cell_package", "auto");
			this.drawNumbers_com(
				this.getPackageNumberText,
				this.getQuesNumberColor,
				"cell_pkg_",
				{ ratio: 0.5 }
			);
		},
		getQuesBorderColor: function(border) {
			return border.isQuesBorder() ? this.quescolor : null;
		},
		getCircleStrokeColor: function(cell) {
			return cell.qchar !== 0 && cell.qnum === -1 ? this.quescolor : null;
		},
		getCircleFillColor: function(cell) {
			return cell.qchar !== 0 && cell.qnum === -1
				? "rgba(167,167,167,0.5)"
				: null;
		},
		getBGCellColor: function(cell) {
			if ((cell.error || cell.qinfo) === 1) {
				return this.errbcolor1;
			} else if (cell.isEmpty()) {
				return "black";
			}
			return null;
		},
		getQuesNumberText: function(cell) {
			return cell.qnum < 0 && cell.qchar
				? this.getNumberTextCore_letter(cell.qchar)
				: "";
		},
		getPackageNumberText: function(cell) {
			var canum = cell.qchar,
				num = cell.qnum;
			if (num >= 0) {
				var text = num.toString(10);
				if (canum !== 0) {
					text += this.getNumberTextCore_letter(canum);
				}
				return text;
			}
			return "";
		},

		drawCellSquare: function() {
			var g = this.vinc("cell_square", "crispEdges", true);

			var rw = this.bw * 0.8 - 1;
			var rh = this.bh * 0.8 - 1;

			g.lineWidth = 1;
			g.strokeStyle = "black";
			g.fillStyle = "rgba(255,255,255,0.5)";
			var clist = this.range.cells;
			for (var i = 0; i < clist.length; i++) {
				var cell = clist[i];
				g.vid = "c_sq_" + cell.id;
				if (cell.qnum !== -1 && cell.qchar) {
					g.shapeRectCenter(cell.bx * this.bw, cell.by * this.bh, rw, rh);
				} else {
					g.vhide();
				}
			}
		},

		drawStartpoint: function() {
			var g = this.vinc("cell_sg", "auto");
			var bd = this.board,
				d = this.range,
				cell = bd.startpos.getc();

			if (
				cell.bx >= d.x1 &&
				d.x2 >= cell.bx &&
				cell.by >= d.y1 &&
				d.y2 >= cell.by
			) {
				g.vid = "text_glpos";
				if (!cell.isnull) {
					g.fillStyle = this.puzzle.mouse.draggingSG ? "red" : this.quescolor;
					this.fillStar(
						g,
						cell.bx * this.bw,
						cell.by * this.bh,
						this.bw * 0.75,
						this.bh * 0.75
					);
				} else {
					g.vhide();
				}
			}
		},

		getCanvasRows: function() {
			return this.getBoardRows() + 2 * this.margin + 0.8;
		},
		getOffsetRows: function() {
			return 0.4;
		},
		setRangeObject: function(x1, y1, x2, y2) {
			this.common.setRangeObject.call(this, x1, y1, x2, y2);
			this.range.capacity = y1 < 0;
		},
		copyBufferData: function(g, g2, x1, y1, x2, y2) {
			this.common.copyBufferData.call(this, g, g2, x1, y1, x2, y2);
			if (g.use.canvas && this.range.capacity) {
				var bd = this.board;
				var sx1 = 0,
					sy1 = 0,
					sx2 = g2.child.width,
					sy2 = (bd.minby - 0.1) * this.bh + this.y0;
				g.context.clearRect(sx1, sy1 - this.y0, sx2, sy2);
				g.drawImage(
					g2.child,
					sx1,
					sy1,
					sx2 - sx1,
					sy2 - sy1,
					sx1 - this.x0,
					sy1 - this.y0,
					sx2 - sx1,
					sy2 - sy1
				);
			}
		},

		drawCapacity: function() {
			var g = this.vinc("capacity", "auto", true),
				bd = this.board;
			if (!this.range.capacity) {
				return;
			}

			if (g.use.canvas) {
				g.context.clearRect(
					0,
					-this.y0,
					g.child.width,
					(bd.minby - 0.1) * this.bh + this.y0
				);
			}

			g.fillStyle = this.quescolor;

			g.vid = "bd_capacity";
			g.font = ((this.ch * 0.66) | 0) + "px " + this.fontfamily;
			g.textAlign = "right";
			g.textBaseline = "middle";
			g.fillText(
				"Max.    " + bd.capacity.count,
				bd.maxbx * this.bw - this.lw,
				-this.bh
			);
		},

		drawCursor_transporter: function() {
			var isOnBoard = this.puzzle.board.minby <= this.puzzle.cursor.by;
			var isOnIndicator = !isOnBoard;
			this.drawCursor(true, isOnBoard && this.puzzle.editmode);
			this.drawCursorOnIndicator(isOnIndicator);
		},

		drawCursorOnIndicator: function(visible) {
			var g = this.vinc("target_cursor", "crispEdges", true),
				bd = this.board;
			if (!this.range.capacity) {
				return;
			}

			var isdraw =
				visible &&
				this.puzzle.editmode &&
				this.puzzle.mouse.inputMode === "auto" &&
				this.puzzle.getConfig("cursor") &&
				!this.outputImage;
			g.vid = "ti";
			if (isdraw) {
				var rect = bd.capacity.rect;
				g.strokeStyle = this.targetColorEdit;
				g.lineWidth = Math.max(this.cw / 16, 2) | 0;
				g.strokeRect(
					rect.bx1 * this.bw,
					rect.by1 * this.bh,
					(rect.bx2 - rect.bx1) * this.bw,
					(rect.by2 - rect.by1) * this.bh
				);
			} else {
				g.vhide();
			}
		}
	},

	//---------------------------------------------------------
	// URLエンコード/デコード処理
	Encode: {
		decodePzpr: function(type) {
			this.decodeCapacity();
			this.board.startpos.bx = 2 * this.decodeOneNumber16() - 1;
			this.board.startpos.by = 2 * this.decodeOneNumber16() - 1;
			this.decodeNumber16();
			var bd = this.board;
			this.genericDecodeNumber16(bd.cell.length, function(c, val) {
				bd.cell[c].qchar = Math.max(0, val);
			});
			this.decodeEmpty();
		},
		encodePzpr: function(type) {
			this.encodeCapacity();
			this.outbstr += this.writeNumber16((this.board.startpos.bx + 1) / 2);
			this.outbstr += this.writeNumber16((this.board.startpos.by + 1) / 2);

			this.encodeNumber16();
			var bd = this.board;
			this.genericEncodeNumber16(bd.cell.length, function(c) {
				var num = bd.cell[c].qchar;
				return num ? num : -1;
			});
			this.encodeEmpty();
		},

		decodeCapacity: function() {
			var barray = this.outbstr.split("/"),
				bd = this.board;
			bd.capacity.count = +barray[0];
			this.outbstr = !!barray[1] ? barray[1] : "";
		},
		encodeCapacity: function() {
			this.outbstr = this.board.capacity.count + "/";
		}
	},
	//---------------------------------------------------------
	FileIO: {
		decodeData: function() {
			this.board.capacity.count = +this.readLine();
			this.decodeG();
			this.decodeCell(function(cell, ca) {
				if (ca === "#") {
					cell.ques = 7;
				} else if (ca !== ".") {
					var inp = ca.split(",");
					cell.qchar = +inp[0];
					cell.qnum = +inp[1];
					if (isNaN(cell.qnum)) {
						cell.qnum = -1;
					}
				}
			});
			this.decodeBorderArrowAns();
		},
		encodeData: function() {
			this.writeLine(this.board.capacity.count);
			this.encodeG();
			this.encodeCell(function(cell) {
				if (cell.ques === 7) {
					return "# ";
				} else if (cell.qnum >= 0) {
					return cell.qchar + "," + cell.qnum + " ";
				} else if (cell.qchar) {
					return cell.qchar + " ";
				}
				return ". ";
			});
			this.encodeBorderArrowAns();
		},
		decodeG: function() {
			var str = this.readLine();
			var arr = str.split(" ");
			this.board.startpos.bx = parseInt(arr[0]);
			this.board.startpos.by = parseInt(arr[1]);
		},
		encodeG: function() {
			this.writeLine(this.board.startpos.bx + " " + this.board.startpos.by);
		}
	},

	//---------------------------------------------------------
	// 正解判定処理実行部
	AnsCheck: {
		checklist: [
			"checkLineExist",
			"checkCrossLine",
			"checkBranchLine",
			"checkNumberHasLetter",
			"checkDeadendLine+",

			"checkStartid",
			"checkOverCapacity",
			"checkUndelivered",
			"checkNoLineNumber",
			"checkOneLoop"
		],

		checkNumberHasLetter: function() {
			this.checkAllCell(function(cell) {
				return cell.isNum() && cell.qchar === 0;
			}, "ceNoChar");
		},

		checkStartid: function() {
			var start = this.board.startpos.getc();
			if (start.lcnt !== 2) {
				start.seterr(1);
				this.failcode.add("stLineNe2");
			}
		},

		checkNoLineNumber: function() {
			this.checkAllCell(function(cell) {
				return cell.isNum() && cell.lcnt === 0;
			}, "numNoLine");
		},

		checkOverCapacity: function() {
			if (this.getTraceErrors().capacity.length > 0) {
				this.failcode.add("nmCapacity");
				this.getTraceErrors().capacity.seterr(1);
			}
		},
		checkUndelivered: function() {
			if (this.getTraceErrors().deliver.length > 0) {
				this.failcode.add("nmDeliver");
				this.getTraceErrors().deliver.seterr(1);
			}
		},

		getTraceErrors: function() {
			if (this._info.trace) {
				return this._info.trace;
			}

			var start = this.board.startpos.getc(),
				path = start.path;
			if (!path || path.circuits !== 1) {
				this._info.trace = {
					capacity: new this.klass.CellList(),
					deliver: new this.klass.CellList()
				};
			} else {
				var path1 = null,
					path2 = null;

				for (var dir = 1; dir <= 4; dir++) {
					var pos = start.getaddr();
					pos.movedir(dir, 1);

					if (!pos.getb().isLine()) {
						continue;
					}
					if (!path1) {
						path1 = this.traceDirection(start, dir);
					} else {
						path2 = this.traceDirection(start, dir);
					}
				}

				if (
					!path2 ||
					path1.deliver.length < path2.deliver.length ||
					(path1.deliver.length === path2.deliver.length &&
						path1.capacity.length < path2.capacity.length)
				) {
					this._info.trace = path1;
				} else {
					this._info.trace = path2;
				}
			}
			return this._info.trace;
		},

		traceDirection: function(start, dir) {
			var maxweight = this.board.capacity.count;
			var pos = start.getaddr();
			var weight = 0;
			var cargo = {};
			var overlimit = new this.klass.CellList();

			do {
				pos.movedir(dir, 2);
				var cell = pos.getc();
				var adb = cell.adjborder;

				if (cell.qchar) {
					var key = cell.qchar + "";
					if (cell.qnum >= 0) {
						/* Pick up package */
						if (!(key in cargo)) {
							cargo[key] = new this.klass.CellList();
						}
						cargo[key].add(cell);

						weight += cell.qnum;
						if (weight > maxweight) {
							overlimit.add(cell);
						}
					} else if (key in cargo) {
						/* Deliver packages */
						cargo[key].each(function(pack) {
							weight -= pack.qnum;
						});

						cargo[key] = new this.klass.CellList();
					}
				}

				if (cell.lcnt !== 2) {
					break;
				} else if (dir !== 1 && adb.bottom.isLine()) {
					dir = 2;
				} else if (dir !== 2 && adb.top.isLine()) {
					dir = 1;
				} else if (dir !== 3 && adb.right.isLine()) {
					dir = 4;
				} else if (dir !== 4 && adb.left.isLine()) {
					dir = 3;
				}
			} while (!pos.equals(start));

			var missed = new this.klass.CellList();
			for (var key in cargo) {
				missed.extend(cargo[key]);
			}

			return { capacity: overlimit, deliver: missed };
		}
	}
});
