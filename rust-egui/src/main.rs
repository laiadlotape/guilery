mod app;
mod animations;
mod canvas;
mod charts;
mod chat;
mod dashboard;
mod data_table;
mod kanban;
mod node_editor;
mod theme_customizer;
mod tree_view;

use app::GalleryApp;

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([1280.0, 800.0])
            .with_title("GUI Gallery - Rust egui"),
        ..Default::default()
    };

    eframe::run_native(
        "GUI Gallery",
        options,
        Box::new(|cc| {
            cc.egui_ctx.set_visuals(egui::Visuals::dark());
            Ok(Box::new(GalleryApp::default()))
        }),
    )
}
