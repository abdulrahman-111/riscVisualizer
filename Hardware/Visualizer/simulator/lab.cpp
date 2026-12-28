#include "VC7SoC.h"
#include "VC7SoC___024root.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <deque>
#include <array>
#include <algorithm>
using namespace std;
using Word = uint32_t;
#define CORE(x) cpu.rootp->C7SoC__DOT__core__DOT__##x
#define FIELD(x) <<",\"" #x "\":"<<+CORE(x)
struct Lab {
    VerilatedContext ctx;
    VC7SoC cpu{&ctx};
    array<Word,32768> image{};
    deque<unsigned char> keys;
    string tx;
    deque<array<Word,2>> switches;
    Word rxCount, txCount, lastRx, lastTx, ramIndex=64;
    Word cycle, retired, stalls, redirects, bypasses, m, w;
    // Dynamic instruction IDs distinguish repeated PCs and held stages.
    array<Word,5> ids;
    void edge(){
        cpu.clk=1; cpu.eval(); ctx.timeInc(50);
        cpu.clk=0; cpu.eval(); ctx.timeInc(50);
    }
    void reset(){
        switches.clear();
        rxCount=txCount=lastRx=lastTx=0;
        cycle=retired=stalls=redirects=bypasses=m=w=0;
        ids={1,0,0,0,0}; keys.clear(); tx.clear();
        cpu.gpio_in=0x55; cpu.tx_ready=1; cpu.rx_valid=0;
        cpu.reset=1; cpu.clk=0; cpu.eval();
        for(int i=0;i<32768;i++) cpu.rootp->C7SoC__DOT__memory[i]=image[i];
        edge(); edge(); cpu.reset=0; cpu.eval();
    }
    bool stall(){return CORE(hazards__DOT__loadUse) && !CORE(redirectE);}
    // Mirror forwarding priority, excluding unused source fields.
    int source(bool b){
        int op=CORE(instrE)&127;
        bool both=op==51||op==35||op==99;
        int rs=b?CORE(rs2E):CORE(rs1E);
        if(!CORE(validE)||!rs||(!both&&(b||!(op==19||op==3||op==103||(op==115&&!(CORE(instrE)&16384)))))) return 0;
        if(CORE(validM)&&CORE(regWriteM)&&CORE(rdM)==rs) return CORE(memReadM)?0:3;
        return CORE(validW)&&CORE(regWriteW)&&CORE(rdW)==rs?4:0;
    }
    Word ram(Word addr){return cpu.rootp->C7SoC__DOT__memory[addr/4];}
    void tick(){
        Word before=ram(0x6a04);
        cpu.rx_valid=!keys.empty();
        if(cpu.rx_valid) cpu.rx_data=keys.front();
        cpu.eval();
        if(cpu.rx_valid&&cpu.rx_ready){ keys.pop_front(); lastRx=cpu.rx_data; ++rxCount; }
        if(cpu.tx_valid){ tx+=char(cpu.tx_data); lastTx=cpu.tx_data; ++txCount; }
        ++cycle; retired+=CORE(validW); stalls+=stall(); redirects+=CORE(redirectE);
        bypasses+=bool(source(false)||source(true));
        w=m; m=CORE(instrE);
        ids={CORE(pcWrite)?cycle+1:ids[0], CORE(ifIdWrite)?ids[0]:ids[1],ids[1],ids[2],ids[3]};
        edge();
        if(before!=ram(0x6a04)){
            switches.push_back({cycle,ram(0x6a04)});
            if(switches.size()>8) switches.pop_front();
        }
    }
    #define SOC(x) cpu.rootp->C7SoC__DOT__##x
    #define PRIV(x) CORE(priv__DOT__##x)
    string snapshot(){
        ostringstream s;
        s<<"{\"cycle\":"<<cycle<<",\"retired\":"<<retired<<",\"stalls\":"<<stalls
         <<",\"redirects\":"<<redirects<<",\"bypasses\":"<<bypasses
         <<",\"fa\":"<<source(false)<<",\"fb\":"<<source(true)<<",\"stall\":"<<stall()
         <<",\"gpio\":"<<cpu.gpio_out<<",\"irq\":"<<+cpu.rootp->C7SoC__DOT__timer_irq
         <<",\"mtime\":"<<SOC(ticks__DOT__mtime)<<",\"mtimecmp\":"<<SOC(ticks__DOT__mtimecmp)
         <<",\"mstatus\":"<<(0x1800|(PRIV(mie)<<3)|(PRIV(mpie)<<7))
         <<",\"mie\":"<<(PRIV(mtie)<<7)<<",\"mtvec\":"<<PRIV(mtvec)
         <<",\"mepc\":"<<PRIV(mepc)<<",\"mcause\":"<<PRIV(mcause)
         <<",\"switches\":"<<cpu.gpio_in<<",\"rxFull\":"<<+SOC(console__DOT__full)
         <<",\"txValid\":"<<+cpu.tx_valid<<",\"rxCount\":"<<rxCount<<",\"txCount\":"<<txCount
         <<",\"lastRx\":"<<lastRx<<",\"lastTx\":"<<lastTx<<",\"pending\":"<<keys.size()
         <<",\"ramIndex\":"<<ramIndex<<",\"ram\":[";
        for(int i=0;i<8;i++) s<<(i?",":"")<<SOC(memory)[ramIndex+i];
        s<<"],\"running\":"<<ram(0x6a04)<<",\"ticks\":"<<ram(0x64ec)<<",\"changes\":"<<ram(0x69f4)<<",\"history\":[";
        for(auto &item:switches) s<<(&item==&switches.front()?"":",")<<"["<<item[0]<<","<<item[1]<<"]";
        s<<"]" FIELD(retE) FIELD(rs1D) FIELD(rs2D) FIELD(rdE)
         FIELD(pcWrite) FIELD(ifIdWrite) FIELD(flushD) FIELD(flushE) FIELD(redirectE)
         FIELD(targetE) FIELD(trapE) FIELD(branchE) FIELD(takenE) FIELD(memReadE)
         FIELD(data1D) FIELD(data2D) FIELD(immD) FIELD(srcAE) FIELD(srcBE)
         FIELD(operandAE) FIELD(operandBE) FIELD(aluResultE) FIELD(aluControlE)
         FIELD(aluResultM) FIELD(readDataM) FIELD(storeDataM) FIELD(busRead) FIELD(busWrite)
         FIELD(regWriteW) FIELD(rdW) FIELD(resultW);
        Word pc[]={CORE(pcF),CORE(pcD),CORE(pcE),CORE(pc4M)-4u,CORE(pc4W)-4u};
        Word ins[]={CORE(instrF),CORE(instrD),CORE(instrE),m,w};
        bool valid[]={true,bool(CORE(validD)),bool(CORE(validE)),bool(CORE(validM)),bool(CORE(validW))};
        s<<",\"pipe\":[";
        for(int i=0;i<5;i++) s<<(i?",":"")<<"["<<(valid[i]?ids[i]:0)<<","<<pc[i]<<","<<ins[i]<<"]";
        s<<"],\"regs\":[";
        for(int i=0;i<32;i++) s<<(i?",":"")<<CORE(rf__DOT__RegArray)[i];
        s<<"]}";
        return s.str();
    }
    string request(string body){
        istringstream in(body);
        string cmd; in>>cmd; tx.clear();
        deque<string> frames;
        if(cmd=="gpio"||cmd=="ram"){
            Word value=0; in>>value;
            if(cmd=="gpio"){ cpu.gpio_in=value; cpu.eval(); }
            else ramIndex=min(value,32760u);
            frames.push_back(snapshot());
        } else if(cmd=="load"){
            image.fill(0); for(auto &v:image) if(!(in>>v)) break;
            reset(); frames.push_back(snapshot());
        } else {
            int count=1; Word bp=0; in>>count>>bp;
            int k; while(in>>k && keys.size()<4096) keys.push_back(k);
            count=clamp(count,1,100000);
            for(int i=1;i<=count;i++){
                Word prev=retired;
                tick();
                bool stop=(cmd=="switch"&&!switches.empty()&&switches.back()[0]==cycle)||
                  (cmd=="interrupt"&&CORE(trapE)&&PRIV(interrupt))||(cmd=="trap"&&CORE(trapE))||(cmd=="return"&&CORE(retE))||
                  (cmd=="read"&&CORE(busRead))||(cmd=="write"&&CORE(busWrite))||
                  (cmd=="rx"&&CORE(busRead)&&CORE(aluResultM)==0x10000000)||
                  (cmd=="prompt"&&tx.ends_with("C7> "))||(cmd=="key"&&tx.ends_with("Key > "))||
                  (cmd=="hazard"&&(stall()||CORE(redirectE)||source(false)||source(true)))||
                  (cmd=="stall"&&stall())||(cmd=="forward"&&(source(false)||source(true)))||
                  (cmd=="redirect"&&CORE(redirectE))||(cmd=="uart"&&!tx.empty())||
                  (cmd=="retire"&&prev!=retired)||(bp&&CORE(pcF)==bp);
                if(stop||i>count-16) frames.push_back(snapshot());
                if(stop) break;
            }
        }
        ostringstream out; out<<"{\"frames\":[";
        for(auto &frame:frames) out<<(&frame==&frames.front()?"":",")<<frame;
        out<<"],\"tx\":[";
        for(size_t i=0;i<tx.size();i++) out<<(i?",":"")<<int((unsigned char)tx[i]);
        return out.str()+"]}";
    }
};
int main(){
    auto lab=make_unique<Lab>();
    lab->reset();
    string line;
    while(getline(cin,line)) cout<<lab->request(line)<<endl;
}



