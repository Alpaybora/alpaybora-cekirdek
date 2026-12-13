// Windows'ta yayın sürümü konsol penceresi açmaz.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    alpaybora_oyun_lib::run()
}
