// Variety.js v3.4.1

(function() {
	var _info = {},
		_list = [];
	function toPID(name) {
		if (!!_info[name]) {
			return name;
		}
		for (var pid in _info) {
			if (!_info[pid].alias) {
				continue;
			}
			for (var type in _info[pid].alias) {
				if (_info[pid].alias[type] === name) {
					return pid;
				}
			}
		}
		return "";
	}

	var variety = (pzpr.variety = pzpr.genre = function(pid) {
		return _info[toPID(pid)] || { valid: false };
	});
	variety.extend = function(obj) {
		for (var n in obj) {
			this[n] = obj[n];
		}
	};
	variety.extend({
		info: _info,
		toPID: toPID,
		exists: function(name) {
			return variety(name).valid;
		},
		each: function(func) {
			for (var pid in _info) {
				func(pid);
			}
		},
		getList: function() {
			return _list.slice();
		}
	});
	delete variety.extend;

	(function(Genre, obj) {
		for (var pzprid in obj) {
			_info[pzprid] = new Genre(pzprid, obj[pzprid]);
			try {
				Object.freeze(_info[pzprid]);
				Object.freeze(_info[pzprid].exists);
				Object.freeze(_info[pzprid].alias);
			} catch (e) {}
		}
	})(
		// eslint-disable-next-line no-unexpected-multiline
		function Genre(pzprid, datalist) {
			this.valid = true;
			this.pid = pzprid; /* パズルID */
			this.script = !!datalist[4]
				? datalist[4]
				: pzprid; /* スクリプトファイル(クラス) */
			this.ja = datalist[2]; /* 日本語パズル名 */
			this.en = datalist[3]; /* 英語パズル名 */
			this.exists = {
				pzprapp: !!datalist[0],
				kanpen: !!datalist[1],
				pencilbox: !!datalist[1]
			};
			this.exists.pencilbox =
				this.exists.pencilbox &&
				pzprid !== "nanro" &&
				pzprid !== "ayeheya" &&
				pzprid !== "kurochute";
			/* pzprurl : ぱずぷれID(URL出力用) */
			/* kanpen  : カンペンID            */
			/* kanpen2 : カンペンID(入力のみ)  */
			this.alias = !!datalist[5] ? datalist[5] : {};
			this.urlid = this.alias.pzprurl || pzprid;
			this.kanpenid = !!datalist[1] ? this.alias.kanpen || pzprid : "";
			_list.push(pzprid);
		},
		{
			aho: [0, 0, "アホになり切れ", "Aho-ni-Narikire", "shikaku"],
			akichi: [0, 0, "Akichiwake", "Akichiwake", "heyawake"],
			alter: [0, 0, "オルタネーション", "Alternation", "hakoiri"],
			amibo: [0, 0, "あみぼー", "Amibo", "amibo"],
			angleloop: [0, 0, "鋭直鈍ループ", "Angle Loop", "kouchoku"],
			anglers: [0, 0, "フィッシング", "Anglers"],
			antmill: [0, 0, "Ant Mill", "Ant Mill", "scrin"],
			anymino: [0, 0, "Anymino", "Anymino", "shimaguni"],
			archipelago: [0, 0, "アーキペラゴ", "Archipelago", "chainedb"],
			aqre: [0, 0, "Aqre", "Aqre", "aqre"],
			aquapelago: [0, 0, "Aquapelago", "Aquapelago"],
			aquarium: [0, 0, "アクアプレース", "Aquarium", "aquarium"],
			araf: [0, 0, "相ダ部屋", "Araf", "araf"],
			armyants: [0, 0, "ぐんたいあり", "Army Ants", "kaero"],
			arrowflow: [0, 0, "アローフロー", "Arrow Flow", "roma"],
			arukone: [0, 0, "アルコネ", "Arukone", "numlin"],
			ayeheya: [0, 1, "∀人∃ＨＥＹＡ", "Ayeheya", "heyawake"],
			balance: [0, 0, "Balance Loop", "Balance Loop"],
			balancelink: [0, 0, "バランスリンク", "Balance Link"],
			balloon: [0, 0, "風船箱", "Balloon Box"],
			barns: [1, 0, "バーンズ", "Barns"],
			batten: [0, 0, "Battenberg Painting", "Battenberg Painting"],
			battleship: [0, 0, "Battleship", "Battleship", "statuepark"],
			bdblock: [1, 0, "ボーダーブロック", "Border Block"],
			bdwalk: [0, 0, "ビルウォーク", "Building Walk", "haisu"],
			bhaibahan: [0, 0, "Bhai Bahan", "Bhai Bahan"],
			blindrush: [0, 0, "猪突猛進", "Blind Rush"],
			bonsan: [1, 0, "ぼんさん", "Bonsan", "bonsan"],
			bosanowa: [1, 0, "ボサノワ", "Bosanowa", "", { alias: "bossanova" }],
			bosnianroad: [0, 0, "Bosnian Road", "Bosnian Road"],
			box: [0, 0, "ボックス", "Box"],
			bramble: [0, 0, "Bramble", "Bramble", "shimaguni"],
			brownies: [0, 0, "ブラウニー", "Brownies", "yosenabe"],
			bunnyhop: [0, 0, "Bunnyhop", "Bunnyhop", "", { alias: "bnuuyhop" }],
			cave: [1, 0, "バッグ", "Cave", "kurodoko", { alias: "bag" }],
			cbanana: [0, 0, "チョコバナナ", "Choco Banana"],
			circlesquare: [0, 0, "Circles and Squares", "Circles and Squares"],
			circuitwalk: [0, 0, "Circuit Walk", "Circuit Walk", "icewalk"],
			context: [0, 0, "Context", "Context"],
			crossstitch: [0, 0, "Crossstitch", "Crossstitch"],
			cts: [0, 0, "Cross the Streams", "Cross the Streams", "nonogram"],
			skyscrapers: [
				0,
				0,
				"ビルディングパズル",
				"Skyscrapers",
				"",
				{ alias: "building", alias2: "skyscraper" }
			],
			canal: [0, 0, "Canal View", "Canal View", "nurikabe"],
			castle: [0, 0, "Castle Wall", "Castle Wall"],
			cbblock: [0, 0, "コンビブロック", "Combi Block"],
			chainedb: [0, 0, "チェンブロ", "Chained Block"],
			chocona: [0, 0, "チョコナ", "Chocona", "shimaguni"],
			cityspace: [1, 0, "City Space", "City Space", "kurodoko"],
			cocktail: [0, 0, "カクテルランプ", "Cocktail Lamp", "shimaguni"],
			coffeemilk: [0, 0, "コーヒー牛乳", "Coffee Milk", "wblink"],
			cojun: [0, 0, "コージュン", "Cojun", "ripple"],
			compass: [0, 0, "Compass", "Compass", "compass"],
			coral: [0, 0, "Coral", "Coral", "nonogram"],
			cornerch: [0, 0, "隅角チェーン", "Corner Chain", "nurikabe"],
			country: [1, 0, "カントリーロード", "Country Road"],
			creek: [1, 0, "クリーク", "Creek"],
			curvedata: [0, 0, "カーブデータ", "Curve Data"],
			"curvedata-aux": [0, 0, "図形の編集", "Edit shape"],
			curving: [0, 0, "カービングロード", "Curving Road"],
			dbchoco: [0, 0, "ダブルチョコ", "Double Choco", "cbblock"],
			detour: [0, 0, "Detour", "Detour", "country"],
			diamond: [0, 0, "Diamond Chain", "Diamond Chain"],
			disco: [0, 0, "ディスコネクション", "Disconnection", "shimaguni"],
			disloop: [0, 0, "Disorderly Loop", "Disorderly Loop", "tapaloop"],
			distopia: [0, 0, "Distopia", "Distopia", "statuepark"],
			dominion: [0, 0, "ドミニオン", "Dominion"],
			doppelblock: [0, 0, "Doppelblock", "Doppelblock", "doppelblock"],
			dosufuwa: [0, 0, "ドッスンフワリ", "Dosun-Fuwari"],
			dotchi: [0, 0, "ドッチループ", "Dotchi-Loop", "country"],
			dotchi2: [0, 0, "ドッチドッチループ", "Dotchi Dotchi Loop", "country"],
			doubleback: [0, 0, "Double Back", "Double Back", "country"],
			easyasabc: [0, 0, "ABCプレース", "Easy as ABC"],
			edamame: [0, 0, "Edamame", "Edamame", "kaidan"],
			elasticlink: [0, 0, "Elastic Link", "Elastic Link"],
			energywalk: [0, 0, "Energy Walk", "Energy Walk", "icewalk"],
			evolmino: [0, 0, "シンカミノ", "Evolmino"],
			factors: [0, 0, "因子の部屋", "Rooms of Factors"],
			fakearrow: [0, 0, "フェイクアロー", "Fake Arrow", "nagare"],
			falling: [0, 0, "Falling Letters", "Falling Letters", "doppelblock"],
			familyphoto: [0, 0, "家族写真", "Family Photo"],
			fillmat: [1, 0, "フィルマット", "Fillmat", "fillmat"],
			fillomino: [
				0,
				1,
				"フィルオミノ",
				"Fillomino",
				"",
				{ kanpen2: "fillomino01" }
			],
			firefly: [1, 0, "ホタルビーム", "Hotaru Beam"],
			firewalk: [1, 0, "ファイアウォーク", "Fire Walk", "icewalk"],
			fivecells: [0, 0, "ファイブセルズ", "FiveCells", "nawabari"],
			forestwalk: [0, 0, "フォレストウォーク", "Forest Walk", "icewalk"],
			fourcells: [0, 0, "フォーセルズ", "FourCells", "nawabari"],
			fracdiv: [0, 0, "分数分割", "Fractional Division"],
			geradeweg: [0, 0, "グラーデヴェグ", "Geradeweg"],
			goishi: [0, 1, "碁石ひろい", "Goishi"],
			gokigen: [1, 0, "ごきげんななめ", "Slant", "gokigen"],
			golemgrad: [0, 0, "Golem Grad", "Golem Grad", "nuriloop"],
			gravel: [0, 0, "Gravel", "Gravel"],
			guidearrow: [0, 0, "ガイドアロー", "Guide Arrow"],
			haisu: [0, 0, "Haisu", "Haisu"],
			hakoiri: [1, 0, "はこいり○△□", "Hakoiri-masashi"],
			hamlepaths: [0, 0, "Hamle Paths", "Hamle Paths", "bonsan"],
			hanare: [0, 0, "はなれ組", "Hanare-gumi", "hanare"],
			hashikake: [
				0,
				1,
				"橋をかけろ",
				"Hashiwokakero",
				"",
				{ pzprurl: "hashi", kanpen: "hashi", alias: "bridges" }
			],
			hasunomura: [0, 0, "はすのむら", "Hasu no Mura", "nurikabe"],
			heavydots: [0, 0, "Heavy Dots", "Heavy Dots"],
			hebi: [1, 0, "へびいちご", "Hebi-Ichigo", "", { old: "snakes" }],
			herugolf: [0, 0, "ヘルゴルフ", "Herugolf"],
			heteromino: [0, 0, "ヘテロミノ", "Heteromino", "nawabari"],
			heyablock: [0, 0, "へやブロ", "Heyablock", "shimaguni"],
			heyabon: [1, 0, "へやぼん", "Heya-Bon", "bonsan"],
			heyapin: [0, 0, "へやピン", "Heyapin"],
			heyawake: [
				0,
				1,
				"へやわけ",
				"Heyawake",
				"heyawake",
				{ alias: "heyawacky" }
			],
			heyajirimisaki: [0, 0, "へやジリみさき", "Heyajirimisaki", "yajilin"],
			hinge: [0, 0, "ちょうつがい", "Hinge", "shimaguni"],
			hitori: [0, 1, "ひとりにしてくれ", "Hitori"],
			icebarn: [1, 0, "アイスバーン", "Icebarn", "icebarn"],
			icelom: [0, 0, "アイスローム", "Icelom", "icebarn"],
			icelom2: [0, 0, "アイスローム２", "Icelom 2", "icebarn"],
			icewalk: [0, 0, "アイスウォーク", "Ice Walk"],
			ichimaga: [0, 0, "イチマガ", "Ichimaga", "ichimaga"],
			ichimagam: [0, 0, "磁石イチマガ", "Magnetic Ichimaga", "ichimaga"],
			ichimagax: [
				0,
				0,
				"一回曲がって交差もするの",
				"Crossing Ichimaga",
				"ichimaga"
			],
			interbd: [0, 0, "International Borders", "International Borders"],
			invlitso: [0, 0, "Inverse LITSO", "Inverse LITSO", "lits"],
			island: [0, 0, "アイランド", "Inaba's Island", "kurotto"],
			isowatari: [0, 0, "イソワタリ", "Isowatari"],
			japanesesums: [0, 0, "Japanese Sums", "Japanese Sums"],
			jatahoku: [0, 0, "JaTaHoKu", "JaTaHoKu"],
			juosan: [0, 0, "縦横さん", "Juosan"],
			kaero: [1, 0, "お家に帰ろう", "Return Home"],
			kaidan: [0, 0, "かいだんしばり", "Stairwell"],
			kaisu: [0, 0, "Kaisu", "Kaisu", "haisu"],
			kakuro: [0, 1, "カックロ", "Kakuro"],
			kakuru: [0, 0, "カックル", "Kakuru"],
			kazunori: [0, 0, "かずのりのへや", "Kazunori Room"],
			keywest: [0, 0, "キーウエスト", "Key West"],
			kinkonkan: [1, 0, "キンコンカン", "Kin-Kon-Kan"],
			kissing: [
				0,
				0,
				"Kissing Polyominoes",
				"Kissing Polyominoes",
				"statuepark"
			],
			koburin: [0, 0, "コブリン", "Koburin", "yajilin"],
			korokoro: [
				0,
				0,
				"ころころボールプレース",
				"Korokoro Ball Place",
				"gravel"
			],
			kouchoku: [0, 0, "交差は直角に限る", "Kouchoku"],
			kramma: [0, 0, "快刀乱麻", "KaitoRamma", "kramma"],
			kramman: [0, 0, "新・快刀乱麻", "New KaitoRamma", "kramma"],
			kropki: [0, 0, "Kropki", "Kropki", "minarism"],
			kurarin: [0, 0, "クラリン", "Kurarin"],
			kurochute: [0, 1, "クロシュート", "Kurochute"],
			kuroclone: [0, 0, "クロクローン", "Kuroclone"],
			kurodoko: [0, 1, "黒どこ(黒マスはどこだ)", "Kurodoko"],
			kuromenbun: [0, 0, "クロメンブン", "Kuromenbun"],
			kurotto: [0, 0, "クロット", "Kurotto"],
			kusabi: [0, 0, "クサビリンク", "Kusabi"],
			ladders: [0, 0, "はしごをかけろ", "Ladders"],
			lapaz: [0, 0, "La Paz", "La Paz"],
			landmeasure: [0, 0, "Land Measurement", "Land Measurement"],
			lightshadow: [0, 0, "Light and Shadow", "Light and Shadow"],
			lightup: [
				0,
				1,
				"美術館",
				"Akari",
				"",
				{ pzprurl: "akari", kanpen: "bijutsukan" }
			],
			lineofsight: [0, 0, "サイトライン", "Line of Sight"],
			lither: [0, 0, "Litherslink", "Litherslink"],
			lits: [1, 1, "ＬＩＴＳ", "LITS", "lits"],
			lixloop: [0, 0, "LIX Loop", "LIX Loop", "yajilin"],
			lohkous: [0, 0, "Lohkous", "Lohkous"],
			lollipops: [0, 0, "ペロペロキャンディ", "Lollipops"],
			longest: [0, 0, "短辺消失", "The Longest"],
			lookair: [0, 0, "るっくえあ", "Look-Air"],
			loopsp: [1, 0, "環状線スペシャル", "Loop Special", "pipelink"],
			loute: [0, 0, "エルート", "L-route"],
			lring: [0, 0, "えるりんぐ", "L-Ring", "balance"],
			magnets: [0, 0, "Magnets", "Magnets"],
			makaro: [0, 0, "マカロ", "Makaro"],
			mannequin: [0, 0, "マネキンゲート", "Mannequin Gate"],
			martini: [0, 0, "マティーニ", "Martini", "shimaguni"],
			marutaring: [0, 0, "マルタリング", "Marutaring", "shimaguni"],
			mashu: [0, 1, "ましゅ", "Masyu", "", { kanpen: "masyu", alias: "pearl" }],
			maxi: [0, 0, "Maxi Loop", "Maxi Loop", "country"],
			meander: [0, 0, "にょろにょろナンバー", "Meandering Numbers", "ripple"],
			meidjuluk: [0, 0, "Meidjuluk", "Meidjuluk", "snakeegg"],
			mejilink: [0, 0, "メジリンク", "Mejilink"],
			minarism: [1, 0, "マイナリズム", "Minarism"],
			mines: [0, 0, "マインスイーパ", "Minesweeper", "kurotto"],
			midloop: [0, 0, "ミッドループ", "Mid-loop"],
			mintonette: [0, 0, "Mintonette", "Mintonette", "firefly"],
			mirrorbk: [0, 0, "ミラーブロック", "Mirror Block", "cbblock"],
			mochikoro: [1, 0, "モチコロ", "Mochikoro", "nurikabe"],
			mochinyoro: [1, 0, "モチにょろ", "Mochinyoro", "nurikabe"],
			moonsun: [0, 0, "月か太陽", "Moon or Sun", "country"],
			morningwalk: [0, 0, "Morning Walk", "Morning Walk", "icewalk"],
			mrokmrno: [0, 0, "OKさんとNOくん", "Mr. OK and Mr. NO"],
			mrtile: [0, 0, "ミラーリングタイル", "Mirroring Tile", "chainedb"],
			mukkonn: [0, 0, "Mukkonn Enn", "Mukkonn Enn", "compass"],
			myopia: [0, 0, "Myopia", "Myopia"],
			nagare: [0, 0, "流れるループ", "Nagareru-Loop"],
			nagenawa: [0, 0, "なげなわ", "Nagenawa", "nagenawa"],
			nanameguri: [0, 0, "ななめぐり", "Nanameguri"],
			nanro: [0, 1, "ナンロー", "Nanro"],
			narrow: [0, 0, "Narrowfence", "Narrowfence", "nawabari"],
			nawabari: [1, 0, "なわばり", "Nawabari", "nawabari"],
			news: [0, 0, "NEWS", "NEWS", "toichika"],
			nibunnogo: [0, 0, "ニブンノゴ", "Nibun-nogo", "lightshadow"],
			nikoji: [0, 0, "NIKOJI", "NIKOJI", "cbblock"],
			nikuzuke: [0, 0, "にくづけ", "Nikuzuke"],
			nondango: [0, 0, "ノンダンゴ", "Nondango"],
			nonogram: [0, 0, "ののぐらむ", "Nonogram"],
			norinori: [0, 1, "のりのり", "Norinori", "lits"],
			norinuri: [0, 0, "海苔ぬり", "Norinuri", "nurikabe"],
			nothing: [0, 0, "オールｏｒナッシング", "All or Nothing", "country"],
			nothree: [0, 0, "ノースリー", "No Three"],
			numcity: [0, 0, "ナンバーシティ一", "Number City", "fillomino"],
			numlin: [
				0,
				1,
				"ナンバーリンク",
				"Numberlink",
				"",
				{ kanpen: "numberlink" }
			],
			numrope: [0, 0, "ナンバーロープ", "Number Rope", "kakuru"],
			nuribou: [1, 0, "ぬりぼう", "Nuribou", "nurikabe"],
			nurikabe: [0, 1, "ぬりかべ", "Nurikabe", "nurikabe"],
			nuriloop: [0, 0, "面積リンク", "Nurikabe Loop"],
			nurimaze: [0, 0, "ぬりめいず", "Nuri-Maze", "nurimaze"],
			nurimisaki: [0, 0, "ぬりみさき", "Nurimisaki", "kurodoko"],
			nuritwin: [0, 0, "ぬりツイン", "Nuritwin", "shimaguni"],
			nuriuzu: [0, 0, "ぬりうず", "Nuri-uzu", "tentaisho"],
			oasis: [0, 0, "Oasis", "Oasis"],
			ovotovata: [0, 0, "Ovotovata", "Ovotovata", "country"],
			oneroom: [0, 0, "ワンルームワンドア", "One Room One Door", "heyawake"],
			onsen: [0, 0, "温泉めぐり", "Onsen-meguri", "country"],
			orbital: [0, 0, "オービタル", "Orbital", "nagenawa"],
			outofsight: [0, 0, "Out Of Sight", "Out Of Sight", "yajikazu"],
			oyakodori: [0, 0, "おやこどり", "Oyakodori", "kaero"],
			paintarea: [1, 0, "ペイントエリア", "Paintarea"],
			parquet: [0, 0, "Parquet", "Parquet"],
			patchwork: [0, 0, "パッチワーク", "Patchwork"],
			pencils: [0, 0, "ペンシルズ", "Pencils"],
			pentatouch: [0, 0, "Penta Touch", "Penta Touch", "statuepark"],
			pentominous: [0, 0, "Pentominous", "Pentominous", "fillomino"],
			pentopia: [0, 0, "Pentopia", "Pentopia", "statuepark"],
			pipelink: [1, 0, "パイプリンク", "Pipelink", "pipelink"],
			pipelinkr: [
				1,
				0,
				"帰ってきたパイプリンク",
				"Pipelink Returns",
				"pipelink"
			],
			pmemory: [0, 0, "Persistence of Memory", "Persistence of Memory"],
			portal: [0, 0, "Portal Loop", "Portal Loop"],
			putteria: [0, 0, "プッテリア", "Putteria", "hanare"],
			ququ: [0, 0, "区区", "Ququ"],
			railpool: [0, 0, "Rail Pool", "Rail Pool"],
			rassi: [0, 0, "Rassi Silai", "Rassi Silai", "country"],
			recoil: [0, 0, "Recoil", "Recoil"],
			rectslider: [0, 0, "四角スライダー", "Rectangle-Slider", "bonsan"],
			reflect: [1, 0, "リフレクトリンク", "Reflect Link"],
			"regional-poly": [
				0,
				0,
				"Regional Polyominoes",
				"Regional Polyominoes",
				"statuepark"
			],
			remlen: [0, 0, "Remembered Length", "Remembered Length", "country"],
			renban: [0, 0, "連番窓口", "Renban-Madoguchi"],
			retroships: [
				0,
				0,
				"Retrograde Battleships",
				"Retrograde Battleships",
				"statuepark"
			],
			retsurin: [0, 0, "Retsurin", "Retsurin", "yajilin"],
			ringring: [0, 0, "リングリング", "Ring-ring", "nagenawa"],
			ripple: [
				0,
				1,
				"波及効果",
				"Ripple Effect",
				"ripple",
				{ kanpen: "hakyukoka" }
			],
			roboticwalk: [0, 0, "Robotic Walk", "Robotic Walk", "icewalk"],
			roma: [0, 0, "ろーま", "Roma", "", { alias: "rome" }],
			roundtrip: [0, 0, "Round Trip", "Round Trip"],
			ruleofthree: [0, 0, "Rule of Three", "Rule of Three", "amibo"],
			sananko: [0, 0, "サンアンコー", "San-Anko", "kakuru"],
			sansaroad: [0, 0, "サンサロード", "Sansa Road", "kurarin"],
			sashikabe: [0, 0, "Sashikabe", "Sashikabe", "loute"],
			sashigane: [0, 0, "さしがね", "Sashigane", "loute"],
			sashikazune: [0, 0, "さしカズね", "Sashikazune", "loute"],
			satogaeri: [
				0,
				1,
				"さとがえり",
				"Satogaeri",
				"bonsan",
				{ alias: "sato", kanpen: "satogaeri" }
			],
			scrabble: [0, 0, "Scrabble", "Scrabble"],
			scrin: [0, 0, "スクリン", "Scrin"],
			seiza: [0, 0, "星座になれたら", "Seiza"],
			sendai: [0, 0, "宮城県仙台市", "Sendai-Miyagi"],
			shakashaka: [0, 1, "シャカシャカ", "Shakashaka"],
			shikaku: [0, 1, "四角に切れ", "Shikaku", "shikaku"],
			shimaguni: [1, 0, "島国", "Shimaguni", "shimaguni"],
			shugaku: [1, 0, "修学旅行の夜", "School Trip"],
			shwolf: [0, 0, "ヤギとオオカミ", "Goats and Wolves", "kramma"],
			simplegako: [0, 0, "シンプルガコ", "Simple Gako"],
			simpleloop: [0, 0, "シンプルループ", "Simple Loop"],
			slalom: [1, 1, "スラローム", "Slalom", "", { alias: "suraromu" }],
			slashpack: [0, 0, "Slash Pack", "Slash Pack"],
			slither: [
				0,
				1,
				"スリザーリンク",
				"Slitherlink",
				"",
				{ kanpen: "slitherlink" }
			],
			slovak: [0, 0, "Slovak Sums", "Slovak Sums"],
			smullyan: [0, 0, "Smullyanic Dynasty", "Smullyanic Dynasty", "context"],
			snake: [0, 0, "Snake", "Snake"],
			snakeegg: [0, 0, "Snake Egg", "Snake Egg"],
			snakepit: [0, 0, "Snake Pit", "Snake Pit", "fillomino"],
			soulmates: [0, 0, "ソウルメイツ", "Soul Mates"],
			starbattle: [0, 0, "スターバトル", "Star Battle"],
			squarejam: [0, 0, "Square Jam", "Square Jam"],
			statuepark: [0, 0, "Statue Park", "Statue Park"],
			"statuepark-aux": [0, 0, "図形の編集", "Edit shape"],
			stostone: [0, 0, "ストストーン", "Stostone", "shimaguni"],
			subomino: [0, 0, "Subomino", "Subomino", "nawabari"],
			sudoku: [0, 1, "数独", "Sudoku"],
			suguru: [0, 0, "ナンバーブロック", "Suguru (Capsules)", "ripple"],
			sukoro: [1, 0, "数コロ", "Sukoro", "sukoro"],
			sukororoom: [0, 0, "数コロ部屋", "Sukoro-room", "sukoro"],
			sumiwake: [0, 0, "すみわけ", "Sumiwake", "heyawake"],
			swslither: [
				0,
				0,
				"Sheep Wolf Slitherlink",
				"Sheep Wolf Slitherlink",
				"slither"
			],
			symmarea: [0, 0, "シンメトリーエリア", "Symmetry Area", "fillomino"],
			tachibk: [0, 0, "たちあわせブロック", "Tachiawase Block"],
			tajmahal: [0, 0, "タージ・マハル", "Taj Mahal", "kouchoku"],
			takoyaki: [0, 0, "たこ焼き", "Takoyaki", "kaidan"],
			tapa: [0, 0, "Tapa", "Tapa"],
			tapaloop: [0, 0, "Tapa-Like Loop", "Tapa-Like Loop"],
			tasquare: [0, 0, "たすくえあ", "Tasquare"],
			tatamibari: [1, 0, "タタミバリ", "Tatamibari"],
			tateyoko: [1, 0, "タテボーヨコボー", "Tatebo-Yokobo"],
			tawa: [0, 0, "たわむれんが", "Tawamurenga"],
			tentaisho: [0, 0, "天体ショー", "Tentaisho"],
			tents: [0, 0, "Tents", "Tents", "tents"],
			teri: [0, 0, "テリトリー", "Territory", "kurodoko"],
			tetrochain: [0, 0, "テトロチェーンＹ", "Tetro Chain-Y"],
			tetrochaink: [0, 0, "テトロチェーンＫ", "Tetro Chain-K", "kurarin"],
			tetroctb: [0, 0, "テトロチェーンＣＴＢ", "Tetro Chain-CTB", "shimaguni"],
			tetrominous: [0, 0, "Tetrominous", "Tetrominous", "fillomino"],
			tilecity: [0, 0, "タイルシティー", "Tile City"],
			tilepaint: [1, 0, "タイルペイント", "Tilepaint"],
			timebomb: [0, 0, "時限爆弾", "Time Bomb", "bonsan"],
			tjunction: [0, 0, "T-Junction", "T-Junction", "tontti"],
			toichika: [0, 0, "遠い誓い", "Toichika"],
			toichika2: [0, 0, "遠い誓い２", "Toichika 2", "toichika"],
			tontonbeya: [0, 0, "とんとんべや", "Tontonbeya", "hakoiri"],
			tontti: [0, 0, "Tonttiraja", "Tonttiraja"],
			topo: [0, 0, "Topo", "Topo", "fillomino"],
			trainstations: [0, 0, "Train Stations", "Train Stations"],
			transporter: [0, 0, "Transporter", "Transporter"],
			tren: [0, 0, "パーキング", "Tren"],
			triplace: [0, 0, "トリプレイス", "Tri-place"],
			trizone: [0, 0, "サントイッチ", "Trizone", "lapaz"],
			tslither: [0, 0, "Touch Slitherlink", "Touch Slitherlink", "vslither"],
			turnaround: [0, 0, "ターンアラウンド", "Turnaround"],
			turnrun: [0, 0, "トツゲキループ", "Turn and Run", "trainstations"],
			twinarea: [0, 0, "ツインエリア", "Twin Area", "hanare"],
			ubahn: [0, 0, "U-Bahn", "U-Bahn"],
			urumi: [0, 0, "Urumi Spirals", "Urumi Spirals"],
			usotatami: [0, 0, "ウソタタミ", "Uso-tatami", "fillmat"],
			usoone: [0, 0, "ウソワン", "Uso-one"],
			uto: [0, 0, "凹凸口", "UTO 凹凸口"],
			uturns: [0, 0, "U-Turns", "U-Turns", "kusabi"],
			vertigo: [0, 0, "Vertigo", "Vertigo", "simpleloop"],
			view: [1, 0, "ヴィウ", "View", "sukoro"],
			voxas: [0, 0, "Voxas", "Voxas"],
			vslither: [0, 0, "Vertex Slitherlink", "Vertex Slitherlink"],
			wafusuma: [0, 0, "和フスマ", "Wafusuma", "fillomino"],
			wagiri: [0, 0, "ごきげんななめ・輪切", "Wagiri", "gokigen"],
			walllogic: [0, 0, "ウォールロジック", "Wall Logic"],
			wataridori: [0, 0, "わたりどり", "Wataridori", "country"],
			waterwalk: [0, 0, "ウォーターウォーク", "Water Walk", "icewalk"],
			wblink: [0, 0, "シロクロリンク", "Shirokuro-link"],
			bwloop: [0, 0, "クロシロループ", "Kuroshiro Loop"],
			wittgen: [0, 0, "デスクプレース", "Wittgenstein Briquet", "kaidan"],
			yajikazu: [1, 0, "やじさんかずさん", "Yajisan-Kazusan"],
			yajilin: [
				0,
				1,
				"ヤジリン",
				"Yajilin",
				"",
				{ pzprurl: "yajilin", kanpen: "yajilin", alias: "yajirin" }
			],
			"yajilin-regions": [
				0,
				0,
				"ヘヤジリン",
				"Regional Yajilin",
				"yajilin",
				{ alias: "yajirin-regions" }
			],
			yajirushi: [0, 0, "見つめあう矢印", "Yajirushi", "toichika"],
			yajirushi2: [0, 0, "見つめあう矢印２", "Yajirushi 2", "toichika"],
			yajisoko: [0, 0, "やじさん倉庫番", "Yajisan-Sokoban", "yosenabe"],
			yajitatami: [0, 0, "ヤジタタミ", "Yajitatami"],
			yinyang: [0, 0, "しろまるくろまる", "Yin-Yang"],
			yokeimoji: [0, 0, "余計文字クロス", "Yokeimoji Cross"],
			yosenabe: [0, 0, "よせなべ", "Yosenabe"],
			zabajaba: [0, 0, "Zabajaba", "Zabajaba", "kaidan"]
		}
	);
})();
