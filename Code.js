function onOpen() {
  DocumentApp.getUi()
    .createMenu('DocFlow')
    .addItem('Hello World', 'hello')
    .addToUi();
}

function hello() {
  DocumentApp.getUi().alert('DocFlow is alive! im so proud of myself')
}
