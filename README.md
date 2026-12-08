# Railroad Studio

This repository contains the source code for
[railroad.studio](https://railroad.studio/).

## About

Railroad Studio is a web app for editing Railroads Online save files. Everything
runs locally in your browser; your save file is never uploaded to a server.

## Editing save files

Railroad Studio never modifies your original save file. Edits happen in memory
only. When you choose to save your changes, the app generates a new .sav file in
the browser's downloads folder.

When you make a change, the app marks the save as having unsaved edits, and the
Download button turns yellow to indicate pending changes. Your browser may also
warn you before navigating away from the page.

Edits made in the tables, on the Bulk Frames page and with the map tools can be
undone and redone with the Undo and Redo buttons, or with Ctrl+Z and Ctrl+Y.
Each time you turn the tree brush on and off is one edit, and Undo and Redo are
disabled while it is on. Undoing every edit marks the save as unmodified again,
unless it has changes that can't be undone, such as changes made from the
console. The History page lists every edit; click one to undo or redo back to
it.

To edit a frame, industry, player, prop or spline track, click one of its values
or its pencil button. Every value you can edit in the row opens for editing, and
Save saves them as one edit. Press Enter to save. Press Escape to put back the
saved values, and again to close the form.

Most of the data in a .sav file can be modified through the studio interface by
using the tabs at the top of the page.

- The **Map** lets you delete frames, tracks, switches and turntables; rerail,
  duplicate and measure frames; flatten, circularize and make parallel copies of
  tracks; and cut or replant trees.
- The **Frame Editor** allows you to change frame name, number, location,
  rotation, freight, and state such as fuel, water and pressure.
- The **Bulk Frames** page lets you lift all frames, or fill their fuel and
  water.
- The **Industry Editor** allows you to change industry type, location,
  orientation, inputs, and outputs.
- The **Player Editor** lets you edit player money and XP.
- The **Prop Editor** allows you to change prop name, text, location, rotation
  and scale.
- The **Spline Track Editor** provides access to the properties of the spline
  track system.

## Editing save files (advanced)

While many things are exposed through the Studio Editor interface, there are
some things where the interface to edit these values does not exist. For
situations where you want to edit something that is not exposed through a
graphical editor, it is possible to use console commands to edit anything stored
within a .sav file by loading that file in to Railroad Studio, modifying the
`window.studio.railroad` object, and then exporting the file. It may be helpful
to call functions which update the user interface, such as
`window.studio.setMapModified()`, which also clears the undo history, and
`window.studio.map.refreshSplines()`.

The following commands can be pasted into the browser's JavaScript console. Note
that these commands will only work after loading a save file:

#### Delete all rolling stock except Betsy

```js
betsy = window.studio.railroad.frames.find((f) => f.name === 'betsy');
window.studio.railroad.frames = [betsy];
window.studio.setMapModified();
```

#### Reset all players money and experience

```js
window.studio.railroad.players.forEach((p) => {
    p.xp = 0;
    p.money = 2000;
});
window.studio.setMapModified();
```

#### Delete all old splines

```js
window.studio.railroad.splines = []; // Catmull-rom tracks (old spline system)
window.studio.railroad.switches = []; // Switch objects (old spline system)
window.studio.setMapModified();
window.studio.map.refreshSplines(); // Update the map view
```

## Development

### Requirements

The build script uses the node package manager `npm` to manage build
dependencies. See
[Downloading and installing npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)
for more information about how to configure npm for your platform.

Once installed, run `npm install` to install the necessary node package
dependencies.

### Building

Run `npm start` to start the webpack-dev-server.

### Testing

Navigate to [http://localhost:8080/](http://localhost:8080/) to perform testing.

### Debugging

Source mappings are created, so you can use the web browser's native debugger.

### Releasing

Every push to `mainline` is built and deployed to production automatically.

### Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for an overview of the code, how files
are read and exported, and the main types.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to
discuss what you would like to change. See [CONTRIBUTING.md](CONTRIBUTING.md)
for the pull request requirements, including the rules for generative AI.

## License

[MIT License](LICENSE).
