// MouseCommon.js v3.4.1

pzpr.classmgr.makeCommon({
	//---------------------------------------------------------
	MouseEvent: {
		// 共通関数
		//---------------------------------------------------------------------------
		// mv.inputcell() Cellのqans(回答データ)に0/1/2のいずれかを入力する。
		// mv.decIC()     0/1/2どれを入力すべきかを決定する。
		//---------------------------------------------------------------------------
		inputShade: function() {
			this.inputcell();
		},
		inputcell: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}
			if (this.inputData === null) {
				this.decIC(cell);
			}

			this.mouseCell = cell;
			this.initFirstCell(cell);

			var shade = 1,
				unshade = 2;
			if (this.inputData === shade && !cell.allowShade()) {
				return;
			}
			if (this.inputData === unshade && !cell.allowUnshade()) {
				return;
			}

			if (this.RBShadeCell && this.inputData === shade) {
				var cell0 = this.firstCell;
				if (
					((cell0.bx & 2) ^ (cell0.by & 2)) !==
					((cell.bx & 2) ^ (cell.by & 2))
				) {
					return;
				}
			}
			if (this.RBShadeCell && this.inputData !== shade) {
				if (this.firstState !== 1 && cell.qans === 1 && this.btn === "right") {
					return;
				}
			}

			cell.setQans(this.inputData === shade ? 1 : 0);
			cell.setQsub(this.inputData === unshade ? 1 : 0);

			cell.draw();

			if (this.cursor.isActive) {
				this.cursor.isActive = false;
				this.cursor.draw();
			}
		},
		initFirstCell: function(cell) {
			if (!this.firstCell.isnull) {
				return;
			}
			this.firstCell = cell;
			this.firstState = cell.qans;
		},
		decIC: function(cell) {
			if (this.inputMode === "shade") {
				this.inputData = cell.qans !== 1 ? 1 : 0;
			} else if (this.inputMode === "unshade") {
				this.inputData = cell.qsub !== 1 ? 2 : 0;
			} else if (
				this.puzzle.getConfig("use") === 1 &&
				this.pid !== "patchwork"
			) {
				if (this.btn === "left") {
					this.inputData = cell.qans !== 1 ? 1 : 0;
				} else if (this.btn === "right") {
					this.inputData = cell.qsub !== 1 ? 2 : 0;
				}
			} else {
				if (!cell.allowShade()) {
					this.inputData = cell.qsub !== 1 ? 2 : 0;
				} else if (!cell.allowUnshade()) {
					this.inputData = cell.qans !== 1 ? 1 : 0;
				} else if (this.btn === "left") {
					if (cell.qans === 1) {
						this.inputData = 2;
					} else if (cell.qsub === 1) {
						this.inputData = 0;
					} else {
						this.inputData = 1;
					}
				} else if (this.btn === "right") {
					if (cell.qans === 1) {
						this.inputData = 0;
					} else if (cell.qsub === 1) {
						this.inputData = 1;
					} else {
						this.inputData = 2;
					}
				}
			}
		},

		//---------------------------------------------------------------------------
		// mv.inputclean_cell() Cellのqans(回答データ)を消去する
		//---------------------------------------------------------------------------
		inputclean_cell: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}

			this.mouseCell = cell;

			var clist = new this.klass.CellList([cell]);
			if (this.puzzle.playmode) {
				clist.ansclear();
			} else {
				clist.allclear();
			}

			cell.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputqnum()      Cellのqnum(数字データ)に数字を入力する
		// mv.inputqnum_main() Cellのqnum(数字データ)に数字を入力する(メイン処理)
		//---------------------------------------------------------------------------
		inputqnum: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}

			if (
				this.cursor.modesnum &&
				this.puzzle.playmode &&
				cell.noNum() &&
				(cell !== this.cursor.getc() ||
					this.getSnumDir(this.inputPoint) !== this.cursor.targetdir)
			) {
				this.setcursorsnum(cell);
			} else if (cell !== this.cursor.getc() || !this.cursor.isActive) {
				this.setcursor(cell);
			} else {
				this.inputqnum_main(cell);
			}
			this.mouseCell = cell;
		},
		inputqnum_main: function(cell) {
			var cell0 = cell,
				puzzle = this.puzzle;
			if (
				puzzle.playmode &&
				cell.qnum !== puzzle.klass.Cell.prototype.qnum &&
				!puzzle.klass.Cell.prototype.supportQnumAnum
			) {
				return;
			}

			if (puzzle.editmode && puzzle.board.roommgr.hastop) {
				cell0 = cell = cell.room.top;
			} else if (puzzle.execConfig("dispmove")) {
				if (cell.isDestination()) {
					cell = cell.base;
				} else if (cell.lcnt > 0) {
					return;
				}
			}

			if (
				cell.enableSubNumberArray &&
				puzzle.playmode &&
				this.cursor.targetdir >= 2
			) {
				var snumpos = [-1, -1, 2, 3, 1, 0][this.cursor.targetdir];
				if (snumpos === -1) {
					return;
				}
				cell.setSnum(snumpos, this.getNewNumber(cell, cell.snum[snumpos]));
			} else if (puzzle.editmode && cell.ques === 51) {
				var target = puzzle.cursor.detectTarget(cell);
				puzzle.key.setnum51(
					cell,
					target,
					this.getNewNumber(cell, puzzle.key.getnum51(cell, target))
				);
			} else {
				cell.setNum(this.getNewNumber(cell, cell.getNum()));
			}

			if (puzzle.execConfig("dispmove") && cell.noNum()) {
				cell.eraseMovedLines(); /* 丸数字がなくなったら付属する線も消去する */
			}

			cell0.draw();
		},
		getNewNumber: function(cell, num) {
			var puzzle = this.puzzle,
				ishatena = puzzle.editmode && !cell.disInputHatena;
			var max = cell.getmaxnum(),
				min = cell.getminnum(),
				val = -1,
				qs = cell.qsub;

			var subtype = 0; // qsubを0～いくつまで入力可能かの設定
			if (puzzle.editmode) {
				subtype = -1;
				if (this.puzzle.painter.enablebcolor) {
					qs = 0;
				}
			} else if (this.cursor.targetdir >= 2) {
				subtype = 0;
				qs = 0;
			} else if (cell.numberWithMB) {
				subtype = 2;
				qs = cell.qsub;
			} else if (
				puzzle.pid === "roma" ||
				puzzle.pid === "arrowflow" ||
				puzzle.pid === "yinyang"
			) {
				subtype = 0;
			} // 全マス埋めるタイプのパズルは補助記号なし
			else if (cell.numberAsObject || puzzle.pid === "hebi") {
				subtype = 1;
			}

			// playmode: subtypeは0以上、 qsにqsub値が入る
			// editmode: subtypeは-1固定、qsは常に0が入る
			if (this.btn === "left") {
				if (num >= max) {
					val = subtype >= 1 ? -2 : -1;
				} else if (qs === 1) {
					val = subtype >= 2 ? -3 : -1;
				} else if (qs === 2) {
					val = -1;
				} else if (num === -1) {
					val = ishatena ? -2 : min;
				} else if (num < min) {
					val = min;
				} else {
					val = num + 1;
				}
			} else if (this.btn === "right") {
				if (qs === 1) {
					val = max;
				} else if (qs === 2) {
					val = -2;
				} else if (num === -1) {
					if (subtype === 1) {
						val = -2;
					} else if (subtype === 2) {
						val = -3;
					} else {
						val = max;
					}
				} else if (num > max) {
					val = max;
				} else if (num <= min && num !== -2) {
					val = ishatena ? -2 : -1;
				} else if (num === -2) {
					val = -1;
				} else {
					val = num - 1;
				}
			}
			return val;
		},

		//---------------------------------------------------------------------------
		// mv.inputFixedNumber() Cellに固定のqnum/anum値を入力する
		//---------------------------------------------------------------------------
		inputFixedNumber: function(num) {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}

			var val = cell.getNum();
			if (val === -1 && cell.qsub > 0) {
				val = -1 - cell.qsub;
			}
			if (this.inputData === null) {
				this.inputData = val === num ? -1 : num;
			}
			if (val !== num || this.inputData === -1) {
				cell.setNum(this.inputData);
				cell.draw();
			}
			this.mouseCell = cell;
		},

		//---------------------------------------------------------------------------
		// mv.inputQues() Cellのquesデータをarrayのとおりに入力する
		//---------------------------------------------------------------------------
		inputQues: function(array) {
			var cell = this.getcell();
			if (cell.isnull) {
				return;
			}

			if (cell !== this.cursor.getc() && this.inputMode === "auto") {
				this.setcursor(cell);
			} else {
				this.inputQues_main(array, cell);
			}
		},
		inputQues_main: function(array, cell) {
			var qu = cell.ques,
				len = array.length;
			if (this.btn === "left") {
				for (var i = 0; i <= len - 1; i++) {
					if (qu === array[i]) {
						cell.setQues(array[i < len - 1 ? i + 1 : 0]);
						break;
					}
				}
			} else {
				for (var i = len - 1; i >= 0; i--) {
					if (qu === array[i]) {
						cell.setQues(array[i > 0 ? i - 1 : len - 1]);
						break;
					}
				}
			}
			cell.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputMB()        Cellのqsub(補助記号)の○, ×データを入力する
		// mv.inputFixedQsub() Cellのqsub(補助記号)の○, ×データを固定で入力する
		// mv.inputBGcolor()   Cellの背景色を入力する
		//---------------------------------------------------------------------------
		inputMB: function() {
			var cell = this.getcell();
			if (cell.isnull) {
				return;
			}

			cell.setQsub((this.btn === "left" ? [1, 2, 0] : [2, 0, 1])[cell.qsub]);
			cell.draw();
		},
		inputFixedQsub: function(val) {
			var cell = this.getcell();
			if (
				cell.isnull ||
				cell.is51cell() ||
				!cell.isValid() ||
				cell === this.mouseCell
			) {
				return;
			}

			if (this.inputData === null) {
				this.inputData = cell.qsub !== val ? val : 0;
			}
			cell.setQsub(this.inputData);
			cell.draw();
			this.mouseCell = cell;
		},
		inputBGcolor: function() {
			var cell = this.getcell();
			if (cell.isnull || cell.is51cell() || cell === this.mouseCell) {
				return;
			}
			if (this.inputData !== null) {
			} else if (this.inputMode === "bgcolor1") {
				this.inputData = cell.qsub !== 1 ? 11 : 10;
			} else if (this.inputMode === "bgcolor2") {
				this.inputData = cell.qsub !== 2 ? 12 : 10;
			} else if (this.btn === "left") {
				if (cell.qsub === 0) {
					this.inputData = 11;
				} else if (cell.qsub === 1) {
					this.inputData = 12;
				} else {
					this.inputData = 10;
				}
			} else {
				if (cell.qsub === 0) {
					this.inputData = 12;
				} else if (cell.qsub === 1) {
					this.inputData = 10;
				} else {
					this.inputData = 11;
				}
			}
			cell.setQsub(this.inputData - 10);
			cell.draw();

			this.mouseCell = cell;
		},

		//---------------------------------------------------------------------------
		// mv.inputdirec()      Cellのdirec(方向)のデータを入力する
		// mv.inputarrow_cell() Cellの矢印を入力する
		//---------------------------------------------------------------------------
		inputdirec: function() {
			var pos = this.getpos(0);
			if (this.prevPos.equals(pos)) {
				return;
			}

			var cell = this.prevPos.getc();
			if (!cell.isnull) {
				if (cell.qnum !== -1) {
					var dir = this.prevPos.getdir(pos, 2);
					if (dir !== cell.NDIR) {
						cell.setQdir(cell.qdir !== dir ? dir : 0);
						cell.draw();
					}
				}
			}
			this.prevPos = pos;
		},
		inputarrow_cell: function() {
			var pos = this.getpos(0);
			if (this.prevPos.equals(pos) && this.inputData === 1) {
				return;
			}

			var dir = pos.NDIR,
				cell = this.prevPos.getc();
			if (!cell.isnull) {
				var dir = this.prevPos.getdir(pos, 2);
				if (dir !== pos.NDIR) {
					this.inputarrow_cell_main(cell, dir);
					cell.draw();
					this.mousereset();
					if (this.cursor.isActive) {
						this.cursor.isActive = false;
						this.cursor.draw();
					}
					return;
				}
			}
			this.prevPos = pos;
		},
		inputarrow_cell_main: function(cell, dir) {
			if (cell.numberAsObject) {
				cell.setNum(dir);
			} else {
				cell.setQdir(dir);
			}
		},

		//---------------------------------------------------------------------------
		// mv.inputtile()  黒タイル、白タイルを入力する
		//---------------------------------------------------------------------------
		inputtile: function() {
			var cell = this.getcell();
			if (cell.isnull || cell.is51cell() || cell === this.mouseCell) {
				return;
			}
			if (this.inputData === null) {
				this.decIC(cell);
			}

			this.mouseCell = cell;
			var clist = cell.room.clist;
			for (var i = 0; i < clist.length; i++) {
				var cell2 = clist[i];
				if (this.inputData === 1 || cell2.qsub !== 3) {
					(this.inputData === 1 ? cell2.setShade : cell2.clrShade).call(cell2);
					cell2.setQsub(this.inputData === 2 ? 1 : 0);
				}
			}
			clist.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputIcebarn()  アイスバーンを入力する
		//---------------------------------------------------------------------------
		inputIcebarn: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}
			if (this.inputData === null) {
				this.inputData = cell.ice() ? 0 : 6;
			}

			cell.setQues(this.inputData);
			cell.drawaround();
			this.mouseCell = cell;
		},

		//---------------------------------------------------------------------------
		// mv.input51()            inputMode=='auto'時に[＼]を作ったり消したりする
		//---------------------------------------------------------------------------
		input51: function() {
			var piece = this.getcell_excell(); /* piece : cell or excell */
			if (piece.isnull) {
				return;
			}

			var group = piece.group;
			if (
				group === "excell" ||
				(group === "cell" && piece !== this.cursor.getc())
			) {
				this.setcursor(piece);
			} else if (group === "cell") {
				this.input51_main(piece);
			}
		},
		input51_main: function(cell) {
			if (this.btn === "right") {
				cell.remove51cell();
			} else if (this.btn === "left") {
				if (!cell.is51cell()) {
					cell.set51cell();
				} else {
					var dx = this.inputPoint.bx - cell.bx,
						dy = this.inputPoint.by - cell.by;
					this.cursor.chtarget(true, dx, dy);
				}
			}

			cell.drawaround();
		},

		//---------------------------------------------------------------------------
		// mv.input51_fixed()      inputMode固定時に[＼]を作ったり消したりする
		//---------------------------------------------------------------------------
		input51_fixed: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}

			if (this.inputMode === "clear") {
				cell.remove51cell();
				this.inputData = 0;
			} else if (this.inputMode === "cell51" && !cell.is51cell()) {
				cell.set51cell();
				this.inputData = 51;
			}

			cell.drawaround();

			this.mouseCell = cell;
		},

		//---------------------------------------------------------------------------
		// mv.inputqnum_cell51()   [＼]のCellに数字を入力する
		//---------------------------------------------------------------------------
		inputqnum_cell51: function() {
			var piece = this.getcell_excell(); /* piece : cell or excell */
			if (piece.isnull || (this.mouseCell === piece && !this.mouseend)) {
				return;
			}

			if (
				this.mousestart &&
				(piece !== this.cursor.getobj() || piece.ques !== 51)
			) {
				this.setcursor(piece);
				this.mousereset();
			} else if (
				(this.mousestart && this.cursor.getNumOfTarget(piece) < 2) ||
				this.mouseend
			) {
				this.inputqnum_main(piece);
				this.mousereset();
			} else {
				this.mouseCell = piece;
				this.inputselect_cell51(piece);
			}
		},
		inputselect_cell51: function(cell) {
			if (this.mousestart) {
				this.prevPos = this.getpos(0);
			} else if (this.mousemove) {
				var dir = this.prevPos.getdir(this.getpos(0), 2);
				if (
					(dir === cell.RT || dir === cell.DN) &&
					dir !== this.cursor.targetdir
				) {
					this.cursor.targetdir = dir;
					this.cursor.draw();
				}
				if (dir !== cell.NDIR) {
					this.mousereset();
				}
			}
		},

		//---------------------------------------------------------------------------
		// mv.inputqnum_cross() Crossのques(問題データ)に0～4を入力する。
		// mv.inputcrossMark()  Crossの黒点を入力する。
		//---------------------------------------------------------------------------
		inputqnum_cross: function() {
			var cross = this.getcross();
			if (cross.isnull || cross === this.mouseCell) {
				return;
			}

			if (cross !== this.cursor.getx()) {
				this.setcursor(cross);
			} else {
				this.inputqnum_main(cross);
			}
			this.mouseCell = cross;
		},
		inputcross_main: function(cross) {
			if (this.btn === "left") {
				cross.setQnum(cross.qnum !== 4 ? cross.qnum + 1 : -2);
			} else if (this.btn === "right") {
				cross.setQnum(cross.qnum !== -2 ? cross.qnum - 1 : 4);
			}
			cross.draw();
		},
		inputcrossMark: function(value) {
			var pos = this.getpos(0.24);
			if (!pos.oncross()) {
				return;
			}
			var bd = this.board,
				bm = bd.hascross === 2 ? 0 : 2;
			if (
				pos.bx < bd.minbx + bm ||
				pos.bx > bd.maxbx - bm ||
				pos.by < bd.minby + bm ||
				pos.by > bd.maxby - bm
			) {
				return;
			}

			var cross = pos.getx();
			if (cross.isnull) {
				return;
			}
			if (value === undefined) {
				value = 1;
			}

			this.puzzle.opemgr.disCombine = true;
			cross.setQnum(cross.qnum === value ? -1 : value);
			this.puzzle.opemgr.disCombine = false;

			cross.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputclean_cross() Crossのqans(回答データ)を消去する
		//---------------------------------------------------------------------------
		inputclean_cross: function() {
			var cross = this.getcross();
			if (cross.isnull || cross === this.mouseCell) {
				return;
			}

			this.mouseCell = cross;

			var xlist = new this.klass.CrossList([cross]);
			if (this.puzzle.playmode) {
				xlist.ansclear();
			} else {
				xlist.allclear();
			}

			cross.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputborder()     盤面境界線のデータを入力する
		// mv.inputQsubLine()   盤面の境界線用補助記号を入力する
		//---------------------------------------------------------------------------
		inputborder: function() {
			var pos = this.getpos(0.35);
			if (this.prevPos.equals(pos)) {
				return;
			}

			var border = this.prevPos.getborderobj(pos);
			if (!border.isnull) {
				if (this.inputData === null) {
					this.inputData = border.isBorder() ? 0 : 1;
				}
				if (this.inputData === 1) {
					border.setBorder();
				} else if (this.inputData === 0) {
					border.removeBorder();
				}
				border.draw();

				if (this.cursor.isActive) {
					this.cursor.isActive = false;
					this.cursor.draw();
				}
			}
			this.prevPos = pos;
		},
		inputQsubLine: function() {
			var pos = this.getpos(0);
			if (this.prevPos.equals(pos)) {
				return;
			}

			var border = this.prevPos.getnb(pos);
			if (!border.isnull) {
				if (this.inputData === null) {
					this.inputData = border.qsub === 0 ? 1 : 0;
				}
				if (this.inputData === 1) {
					border.setQsub(1);
				} else if (this.inputData === 0) {
					border.setQsub(0);
				}
				border.draw();

				if (this.cursor.isActive) {
					this.cursor.isActive = false;
					this.cursor.draw();
				}
			}
			this.prevPos = pos;
		},

		//---------------------------------------------------------------------------
		// mv.inputLine()     盤面の線を入力する
		// mv.inputMoveLine() 移動系パズル向けに盤面の線を入力する
		//---------------------------------------------------------------------------
		inputLine: function() {
			/* "ものを動かしたように描画する"でなければinputLineと同じ */
			if (this.puzzle.execConfig("dispmove")) {
				this.inputMoveLine();
				return;
			}

			var cell = this.getcell();
			this.initFirstCell(cell);

			var pos, border;
			if (!this.board.borderAsLine) {
				pos = this.getpos(0);
				if (this.prevPos.equals(pos)) {
					return;
				}
				border = this.prevPos.getnb(pos);
			} else {
				pos = this.getpos(0.35);
				if (this.prevPos.equals(pos)) {
					return;
				}
				border = this.prevPos.getborderobj(pos);
			}

			if (!border.isnull) {
				if (this.inputData === null) {
					this.inputData = border.isLine() ? 0 : 1;
				}
				if (this.inputData === 1) {
					border.setLine();
				} else if (this.inputData === 0) {
					border.removeLine();
				}
				border.draw();

				if (this.cursor.isActive) {
					this.cursor.isActive = false;
					this.cursor.draw();
				}
			}
			this.prevPos = pos;
		},
		inputMoveLine: function() {
			var moving = true;
			var targetCell = this.getcell();

			while (moving) {
				moving = false;
				var cell =
					this.mouseCell && !this.mousestart
						? this.mouseCell.getOrthogonalCell(targetCell)
						: targetCell;
				if (cell.isnull) {
					return;
				}

				var cell0 = this.mouseCell,
					pos = cell.getaddr();
				/* 初回はこの中に入ってきます。 */
				if (this.mousestart && cell.isDestination()) {
					this.mouseCell = cell;
					this.prevPos = pos;
					cell.draw();
				} else if (this.mousemove && !cell0.isnull) {
					if (cell0.path && cell.path && cell.path !== cell0.path) {
						if (cell.isDeparture() && !cell.isDestination()) {
							return;
						}

						/* Allow connecting a qnum and an anum */
						if ((cell0.base.qnum === -1) === (cell.base.qnum === -1)) {
							return;
						}
					}

					/* 移動中の場合 */
					var border = this.prevPos.getnb(pos);
					if (
						!border.isnull &&
						((!border.isLine() && cell.lcnt <= 1) ||
							(border.isLine() && cell0.lcnt === 1))
					) {
						var old = border.isLine();
						if (!old) {
							border.setLine();
						} else {
							border.removeLine();
						}
						this.puzzle.opemgr.changeflag = true;
						if (old !== border.isLine()) {
							if (!cell.isDestination()) {
								this.mouseCell = this.board.emptycell;
								cell.base.draw();
								cell.path.destination.draw();
							} else {
								this.mouseCell = cell;
								this.prevPos = pos;
								moving = true;
							}
							border.draw();
						}
					}
				}
			}
		},

		//---------------------------------------------------------------------------
		// mv.inputpeke()   盤面の線が通らないことを示す×を入力する
		//---------------------------------------------------------------------------
		inputpeke: function() {
			var pos = this.getpos(0.22);
			if (this.prevPos.equals(pos)) {
				return;
			}

			var border = pos.getb();
			if (!border.isnull) {
				if (this.inputData === null) {
					this.inputData = border.qsub !== 2 ? 2 : 3;
				}
				if (
					this.inputData === 2 &&
					border.isLine() &&
					this.puzzle.execConfig("dispmove")
				) {
				} else if (this.inputData === 2) {
					border.setPeke();
				} else if (this.inputData === 3 && this.puzzle.execConfig("dispmove")) {
					border.setQsub(0);
				} else if (this.inputData === 3) {
					border.removeLineAndQsub();
				}
				border.draw();
			}
			this.prevPos = pos;
		},
		inputpeke_ifborder: function() {
			var border = this.getpos(0.22).getb();
			if (border.group === "border" && !border.isnull) {
				this.inputpeke();
				return true;
			}
			return false;
		},

		//---------------------------------------------------------------------------
		// mv.inputdiraux_mousedown()   input lines/pekes/dir aux marks: mousedown
		// mv.inputdiraux_mousemove()                                    mousemove
		// mv.clickdiraux()                                              click
		//---------------------------------------------------------------------------
		inputdiraux: function() {
			if (this.mousestart || this.mousemove) {
				this.inputdiraux_mousemove();
			} else if (this.mouseend && this.notInputted()) {
				this.clickdiraux();
			}
		},

		inputdiraux_mousedown: function() {
			var pos = this.getpos(0.22),
				border = pos.getb();
			if (!border.isnull) {
				this.inputData = border.isnull || border.qsub !== 2 ? 2 : 3;
				this.inputpeke();
			}
		},
		inputdiraux_mousemove: function() {
			var pos = this.getpos(0);
			if (pos.getc().isnull) {
				return;
			}

			var border = this.prevPos.getnb(pos);
			if (!border.isnull) {
				var newval = null,
					dir = this.prevPos.getdir(pos, 2);
				if (this.inputData === null) {
					this.inputData = border.qsub !== 10 + dir ? 11 : 0;
				}
				if (this.inputData === 11) {
					newval = 10 + dir;
				} else if (this.inputData === 0 && border.qsub === 10 + dir) {
					newval = 0;
				}
				if (newval !== null) {
					border.setQsub(newval);
					border.draw();
				}
			}
			this.prevPos = pos;
		},
		clickdiraux: function() {
			var pos = this.getpos(0.22);
			if (this.prevPos.equals(pos)) {
				return;
			}

			var border = pos.getb();
			if (border.isnull) {
				return;
			}

			var trans = { 0: 2, 2: 0 },
				qs = border.qsub;
			if (!border.isvert) {
				trans =
					this.btn === "left"
						? { 0: 2, 2: 11, 11: 12, 12: 0 }
						: { 0: 12, 12: 11, 11: 2, 2: 0 };
			} else {
				trans =
					this.btn === "left"
						? { 0: 2, 2: 13, 13: 14, 14: 0 }
						: { 0: 14, 14: 13, 13: 2, 2: 0 };
			}
			qs = trans[qs] || 0;
			if (this.inputMode === "diraux" && qs === 2) {
				qs = trans[qs] || 0;
			}

			border.setQsub(qs);
			border.draw();
		},

		//---------------------------------------------------------------------------
		// mv.inputTateyoko() 縦棒・横棒をドラッグで入力する
		//---------------------------------------------------------------------------
		inputTateyoko: function(plus) {
			if (this.mouseend && this.notInputted() && !!this.clickTateyoko) {
				this.clickTateyoko();
				return;
			}

			var cell = this.getcell();
			if (cell.isnull) {
				return;
			}

			// 黒マス上なら何もしない
			if (this.pid !== "amibo" && (!cell.isValid() || cell.ques === 1)) {
			} else if (this.pid === "amibo" && cell.isNum()) {
			}
			// 初回 or 入力し続けていて別のマスに移動した場合
			else if (this.mouseCell !== cell) {
				this.firstPoint.set(this.inputPoint);
			}
			// まだ入力していないセルの場合
			else if (this.firstPoint.bx !== null) {
				var val = null,
					dx = this.inputPoint.bx - this.firstPoint.bx,
					dy = this.inputPoint.by - this.firstPoint.by;
				if (dy <= -0.5 || 0.5 <= dy) {
					val = 1;
				} else if (dx <= -0.5 || 0.5 <= dx) {
					val = 2;
				}

				if (val !== null) {
					var shape = 0;
					if (this.puzzle.playmode) {
						shape = { 0: 0, 11: 3, 12: 1, 13: 2 }[cell.qans];
					} else {
						shape = { "-1": 0, 1: 3, 2: 1, 3: 2 }[cell.qnum];
					}
					if (this.inputData === null ? shape & val : this.inputData <= 0) {
						val = !plus ? 0 : -val;
					}

					// 描画・後処理
					if (!plus) {
						shape = val;
					} else if (val > 0) {
						shape |= val;
					} else {
						shape &= ~-val;
					}

					if (this.puzzle.playmode) {
						cell.setQans([0, 12, 13, 11][shape]);
					} else {
						cell.setQnum([-1, 2, 3, 1][shape]);
					}
					cell.draw();

					this.inputData = +(val > 0);
					this.firstPoint.reset();

					if (this.pid === "tatamibari" || this.pid === "ladders") {
						this.mousereset();
					}
				}
			}

			this.mouseCell = cell;
		},

		inputempty: function() {
			var cell = this.getcell();
			if (cell.isnull || cell === this.mouseCell) {
				return;
			}

			if (this.inputData === null) {
				this.inputData = cell.isEmpty() ? 0 : 7;
			}

			cell.setValid(this.inputData);
			this.mouseCell = cell;
		},

		//---------------------------------------------------------------------------
		// Prefab auto modes
		//---------------------------------------------------------------------------
		mouseinputAutoEdit_qnum: function() {
			if (this.mousestart) {
				this.inputqnum();
			}
		},
		mouseinputAutoEdit_areanum: function() {
			if (this.mousestart || this.mousemove) {
				this.inputborder();
			} else if (this.mouseend && this.notInputted()) {
				this.inputqnum();
			}
		},

		mouseinputAutoPlay_cell: function() {
			this.inputcell();
		},
		mouseinputAutoPlay_cellpeke: function() {
			if (this.mousestart) {
				this.isDraggingPeke = this.puzzle.key.isALT;
			}

			if (this.isDraggingPeke) {
				this.inputpeke();
			} else {
				this.inputcell();
			}
		},
		mouseinputAutoPlay_qnum: function() {
			if (this.mousestart) {
				this.inputqnum();
			}
		},

		mouseinputAutoPlay_border: function() {
			if (this.mousestart || this.mousemove) {
				if (this.btn === "left" && this.isBorderMode()) {
					this.inputborder();
				} else {
					this.inputQsubLine();
				}
			}
		},

		mouseinputAutoPlay_line: function(withMB) {
			if (this.btn === "left") {
				if (this.mousestart || this.mousemove) {
					this.inputLine();
				}
			} else if (this.btn === "right") {
				if (this.mousestart || this.mousemove) {
					this.inputpeke();
				}
			}
			if (this.mouseend && this.notInputted()) {
				this.prevPos = new this.klass.Address();
				if (!this.inputpeke_ifborder() && withMB) {
					this.inputMB();
				}
			}
		},
		mouseinputAutoPlay_lineMB: function() {
			if (this.mousestart) {
				this.isDraggingBG = this.puzzle.key.isALT;
			}
			if (this.isDraggingBG) {
				this.inputBGcolor();
			} else {
				this.mouseinputAutoPlay_line(true);
			}
		},
		mouseinputAutoPlay_lineDir: function() {
			if (this.btn === "right") {
				if (this.mousestart) {
					this.inputdiraux_mousedown();
				} else if (this.inputData === 2 || this.inputData === 3) {
					this.inputpeke();
				} else if (this.mousemove) {
					this.inputdiraux_mousemove();
				}
			} else {
				if (this.mousestart || this.mousemove) {
					this.inputLine();
				} else if (this.mouseend && this.notInputted()) {
					this.clickdiraux();
				}
			}
		},

		//---------------------------------------------------------------------------
		// mv.dispInfoBlk()  ひとつながりの黒マスを赤く表示する
		// mv.dispInfoUblk()
		// mv.dispInfoBlk8() ななめつながりの黒マスを赤く表示する
		// mv.dispInfoLine()   ひとつながりの線を赤く表示する
		//---------------------------------------------------------------------------
		dispInfoBlk: function() {
			var cell = this.getcell();
			this.mousereset();
			if (cell.isnull || !cell.isShade()) {
				return;
			}
			if (!this.RBShadeCell) {
				cell.sblk.clist.setinfo(1);
			} else {
				this.dispInfoBlk8(cell);
			}
			this.board.hasinfo = true;
			this.puzzle.redraw();
		},
		dispInfoUblk: function() {
			var cell = this.getcell();
			this.mousereset();
			if (cell.isnull || !cell.isUnshade()) {
				return;
			}
			cell.ublk.clist.setinfo(1);
			this.board.hasinfo = true;
			this.puzzle.redraw();
		},
		dispInfoBlk8: function(cell0) {
			var stack = [cell0];
			while (stack.length > 0) {
				var cell = stack.pop();
				if (cell.qinfo !== 0) {
					continue;
				}

				cell.setinfo(1);
				var bx = cell.bx,
					by = cell.by,
					clist = this.board.cellinside(bx - 2, by - 2, bx + 2, by + 2);
				for (var i = 0; i < clist.length; i++) {
					var cell2 = clist[i];
					if (cell2.qinfo === 0 && cell2.isShade()) {
						stack.push(cell2);
					}
				}
			}
		},

		dispInfoLine: function() {
			var bd = this.board,
				border = this.getborder(0.15);
			this.mousereset();
			if (border.isnull) {
				return;
			}

			if (!border.isLine()) {
				var piece = !bd.borderAsLine
					? this.getcell()
					: this.getcross(); /* cell or cross */
				if (
					piece.isnull ||
					(bd.linegraph.isLineCross && (piece.lcnt === 3 || piece.lcnt === 4))
				) {
					return;
				}
				var adb = piece.adjborder;
				if (adb.left.isLine()) {
					border = adb.left;
				} else if (adb.right.isLine()) {
					border = adb.right;
				} else if (adb.top.isLine()) {
					border = adb.top;
				} else if (adb.bottom.isLine()) {
					border = adb.bottom;
				} else {
					return;
				}
			}
			if (border.isnull) {
				return;
			}

			bd.border.setinfo(-1);
			border.path.setedgeinfo(1);
			bd.hasinfo = true;
			this.puzzle.redraw();
		}
	}
});
