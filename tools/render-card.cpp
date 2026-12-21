// Render the task gallery from unannotated Cycles frames and English labels.
// g++ -O2 -std=c++17 tools/render-card.cpp $(pkg-config --cflags --libs cairo libwebp jsoncpp) -o render-card
// ./render-card output-directory < english-cards.jsonl
#include <cairo/cairo.h>
#include <json/json.h>
#include <webp/encode.h>
#include <algorithm>
#include <cmath>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <vector>
using namespace std;
namespace fs = std::filesystem;

struct Box {
    double x, y, w, h;
    bool overlaps(const Box& b) const {
        return x < b.x+b.w+3 && b.x < x+w+3 && y < b.y+b.h+3 && b.y < y+h+3;
    }
};
struct Label {
    double x,y;
    string name;
    Box box{};
};
void render(const Json::Value& row, const fs::path& root) {
    const auto path = fs::path(row["path"].asString());
    if (path.is_absolute() || path.string().find("..")!=string::npos) throw runtime_error("Invalid card path");
    auto raw=cairo_image_surface_create_from_png(row["src"].asCString());
    if(cairo_image_surface_get_width(raw)!=1280 || cairo_image_surface_get_height(raw)!=720)
        throw runtime_error("Missing or unexpected frame for "+path.string());
    auto sheet=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,1280,798);
    auto cr=cairo_create(sheet);
    cairo_set_source_rgb(cr,.095,.104,.119);
    cairo_paint(cr);
    cairo_set_source_surface(cr,raw,0,0);
    cairo_paint(cr);
    cairo_surface_destroy(raw);
    auto font=[&](double size,bool bold=true) {
        cairo_select_font_face(cr,"Lato",CAIRO_FONT_SLANT_NORMAL,bold?CAIRO_FONT_WEIGHT_BOLD:CAIRO_FONT_WEIGHT_NORMAL);
        cairo_set_font_size(cr,size);
    };
    auto width=[&](const string& s) {
        cairo_text_extents_t ext;
        cairo_text_extents(cr,s.c_str(),&ext);
        return ext.x_advance;
    };
    auto line=[&](double x,double y,double u,double v,double weight) {
        cairo_move_to(cr,x,y);cairo_line_to(cr,u,v);cairo_set_line_width(cr,weight);cairo_stroke(cr);
    };
    auto dot=[&](double x,double y,double r) {cairo_new_sub_path(cr);cairo_arc(cr,x,y,r,0,2*M_PI);};
    auto gold=[&]() {cairo_set_source_rgb(cr,1,.82,.19);};
    auto dark=[&]() {cairo_set_source_rgba(cr,.05,.055,.065,.92);};
    // Camera framing is identical to the exporter, including near-edge markers.
    double scale=1;
    for(const auto& mark:row["marks"]) {
        double x=mark[0][0].asDouble(),y=mark[0][1].asDouble();
        scale=min({scale,594/(abs(x-640)+.01),(y<360?285:308)/(abs(y-360)+.01)});
    }
    if(row["kind"]!="overview") scale=max(.86,scale);
    auto X=[&](const Json::Value& p){return 640+(p[0].asDouble()-640)*scale;};
    auto Y=[&](const Json::Value& p){return 360+(p[1].asDouble()-360)*scale;};
    cairo_save(cr);
    cairo_rectangle(cr,0,0,1280,720);cairo_clip(cr);
    cairo_set_source_rgba(cr,.16,.86,.35,.43);
    for(const auto& spot:row["spots"]) { dot(X(spot),Y(spot),6);cairo_fill(cr); }
    vector<Label> labels;
    vector<Box> avoid;
    for(const auto& mark:row["marks"]) {
        double x=X(mark[0]),y=Y(mark[0]);
        if(x<0 || x>=1280 || y<0 || y>=720) throw runtime_error("Marker outside "+path.string());
        labels.push_back({x,y,mark[1].asString()});
        avoid.push_back({x-17,y-51,34,68});
    }
    const int size=labels.size()>18?15:labels.size()>8?18:22;
    font(size);
    for(auto& l:labels) {
        const double w=ceil(width(l.name))+14,h=size+10;
        double best=1e9;
        // Test both sides of each star, then search free space for crowded shelves.
        auto tryBox=[&](double x,double y) {
            Box b{clamp(x,6.,1274.-w),clamp(y,5.,715.-h),w,h};
            double score=hypot(max({0.,b.x-l.x,l.x-b.x-w}), b.y+h/2-l.y+40);
            if(score>=best) return;
            for(const auto& existing:avoid) if(b.overlaps(existing)) return;
            l.box=b;best=score;
        };
        for(int i=0;i<720;i+=h+4) for(int sign:{1,-1}) {
            tryBox(l.x+24,l.y-40-h/2+sign*i);
            tryBox(l.x-24-w,l.y-40-h/2+sign*i);
        }
        if(best>100) for(double y=6;y+h<718;y+=9)
            for(double x=6;x+w<1278;x+=16) tryBox(x,y);
        if(best==1e9) throw runtime_error("No label space in "+path.string());
        avoid.push_back(l.box);
        if(best>30) {
            double x=clamp(l.x,l.box.x,l.box.x+w),y=l.box.y+h/2;
            dark();line(l.x,l.y-40,x,y,3.2);gold();line(l.x,l.y-40,x,y,1.6);
        }
    }
    for(const auto& l:labels) {
        double x=l.x,y=l.y;
        dark();dot(x,y,15);cairo_set_line_width(cr,5);cairo_stroke(cr);
        gold();dot(x,y,15);cairo_set_line_width(cr,3);cairo_stroke(cr);
        line(x,y-17,x,y-32,2.5);
        cairo_new_path(cr);
        for(int k=0;k<10;k++) {
            double r=k%2?5:11;
            cairo_line_to(cr,x+r*sin(k*M_PI/5),y-40-r*cos(k*M_PI/5));
        }
        cairo_close_path(cr);cairo_fill_preserve(cr);dark();cairo_set_line_width(cr,1);cairo_stroke(cr);
        const auto& b=l.box;
        cairo_rectangle(cr,b.x+4,b.y+4,b.w-8,b.h-8);
        cairo_set_line_join(cr,CAIRO_LINE_JOIN_ROUND);cairo_set_line_width(cr,8);
        cairo_stroke_preserve(cr);cairo_fill(cr);
        cairo_set_source_rgb(cr,1,.895,.43);
        cairo_move_to(cr,b.x+7,b.y+b.h/2+.34*size);cairo_show_text(cr,l.name.c_str());
    }
    cairo_restore(cr);
    auto meta=row["meta"].asString(),title=row["title"].asString(),note=row["note"].asString();
    font(18);double mw=width(meta);
    auto text=[&](const string& s,double x,double y,double maxw,int pt,bool bold) {
        font(pt,bold);
        while(width(s)>maxw && pt>13) font(--pt,bold);
        if(width(s)>maxw) throw runtime_error("Footer overflow "+path.string());
        cairo_move_to(cr,x,y);cairo_show_text(cr,s.c_str());
    };
    gold();text(meta,1260-mw,751,mw,18,true);
    cairo_set_source_rgb(cr,.99,.99,.99);text(title,20,751,1218-mw,24,true);
    cairo_set_source_rgb(cr,.85,.87,.9);text(note,20,781,1240,21,false);
    if(cairo_status(cr)!=CAIRO_STATUS_SUCCESS) throw runtime_error("Card render failed");
    cairo_destroy(cr);cairo_surface_flush(sheet);
    uint8_t* webp=nullptr;
    auto n=WebPEncodeBGRA(cairo_image_surface_get_data(sheet),1280,798,cairo_image_surface_get_stride(sheet),77,&webp);
    if(!n) throw runtime_error("WebP encoding failed");
    fs::create_directories((root/path).parent_path());
    ofstream out(root/path,ios::binary);
    out.write(reinterpret_cast<char*>(webp),n);
    out.close();
    if(!out) throw runtime_error("Write failed");
    WebPFree(webp);cairo_surface_destroy(sheet);
}
int main(int argc, char** argv) {
    if(argc!=2) return 1;
    string s;
    while(getline(cin,s)) {
        Json::Value row;
        istringstream(s)>>row;
        render(row,argv[1]);
    }
}
