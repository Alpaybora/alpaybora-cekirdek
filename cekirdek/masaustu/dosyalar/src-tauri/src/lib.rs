// Alpaybora masaüstü kabuğu: oyunun web dosyalarını sistemin web görünümünde açar
// (Mac: WKWebView, Windows: WebView2). Oyun kodu mobil sürümle aynıdır; köprü kit/native.js içindedir.
// Eklentiler: opener (dış bağlantılar sistem tarayıcısında), iap (App Store / Microsoft Store ödemesi).
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_iap::init())
        .run(tauri::generate_context!())
        .expect("oyun penceresi açılamadı");
}
