// test/puzzle/keyinput_test.js

var assert = require("assert");

var pzpr = require("../../dist/js/pzpr.js");

function keyEvent(props) {
	var e = {
		target: null,
		stopPropagation: function() {},
		preventDefault: function() {}
	};
	for (var k in props) {
		e[k] = props[k];
	}
	return e;
}

var metaDown = keyEvent({ key: "Meta", keyCode: 91, metaKey: true });
var metaUp = keyEvent({ key: "Meta", keyCode: 91, metaKey: false });
var cmdZDown = keyEvent({ key: "z", keyCode: 90, metaKey: true });
var cmdZUp = keyEvent({ key: "z", keyCode: 90, metaKey: true });

function setup() {
	var puzzle = new pzpr.Puzzle().open("nurikabe/3/3");
	var keyups = [];
	puzzle.on("key", function(puzzle, c) {
		if (puzzle.key.keyup) {
			keyups.push(c);
		}
	});
	return { puzzle: puzzle, kc: puzzle.key, keyups: keyups };
}

describe("Cmd+Z key release (#73)", function() {
	it("releases Z when only Cmd's keyup arrives (macOS drops Z's)", function() {
		var t = setup();
		t.kc.e_keydown(metaDown);
		t.kc.e_keydown(cmdZDown);
		assert.equal(t.kc.isZ, true);

		t.kc.e_keyup(metaUp);
		assert.equal(t.kc.isZ, false);
		assert.deepEqual(t.keyups, ["meta"]);
	});

	it("still handles Z's keyup when it does arrive", function() {
		var t = setup();
		t.kc.e_keydown(metaDown);
		t.kc.e_keydown(cmdZDown);
		t.kc.e_keyup(cmdZUp);
		assert.equal(t.kc.isZ, false);

		t.kc.e_keyup(metaUp);
		assert.equal(t.kc.isZ, false);
		assert.deepEqual(t.keyups, ["meta+z", "meta"]);
	});
});
