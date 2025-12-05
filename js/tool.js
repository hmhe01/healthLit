function get_detail_id() {
    return window.location.search.split("=")[1] || "0"
}