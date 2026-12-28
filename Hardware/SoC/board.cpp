// Virtual board adapter. Only the RTL implements the processor and devices.
#include "VC7SoC.h"
#include <conio.h>
#include <windows.h>
#include <fcntl.h>
#include <io.h>
#include <cstdio>
#include <cstdlib>
#include <string>
int main(int argc, char** argv) {
    VerilatedContext ctx;
    ctx.commandArgs(argc,argv);
    VC7SoC board(&ctx);
    bool test = argc>1 && std::string(argv[1])=="--check";
    // A test driver can exchange UART bytes over pipes without a keyboard.
    bool piped = argc>1 && std::string(argv[1])=="--stdio";
    _setmode(_fileno(stdout), _O_BINARY);
    std::string output;
    // A virtual bank of switches. Optional command-line override.
    board.gpio_in=0;
    for (int i=1;i<argc;++i)
        if (std::string(argv[i]).starts_with("--switches="))
            board.gpio_in=std::strtoul(argv[i]+11,nullptr,0);
    std::string pendingKeys;
    board.rx_valid=0;
    board.rx_data=0;
    board.tx_ready=1;
    for (unsigned long long cycle=0; !ctx.gotFinish(); ++cycle) {
        board.reset=cycle<3;
        if (test && cycle==30) {board.rx_valid=1; board.rx_data='7';}
        if (!test && cycle>3 && !(cycle%512) && !board.rx_valid) {
            if (piped) {
                HANDLE in=GetStdHandle(STD_INPUT_HANDLE);
                DWORD pending=0, read=0;
                if (!PeekNamedPipe(in,nullptr,0,nullptr,&pending,nullptr)) break;
                if (pending && ReadFile(in,&board.rx_data,1,&read,nullptr))
                    board.rx_valid=(read==1);
            } else {
                if (pendingKeys.empty() && _kbhit()) {
                    int ch=_getch();
                    if (ch==27) break;
                    if (ch==0 || ch==224) {
                        switch (_getch()) {
                        case 72: pendingKeys="\033[A"; break;
                        case 80: pendingKeys="\033[B"; break;
                        case 77: pendingKeys="\033[C"; break;
                        case 75: pendingKeys="\033[D"; break;
                        case 71: pendingKeys="\033[H"; break;
                        case 79: pendingKeys="\033[F"; break;
                        case 83: pendingKeys="\033[3~"; break;
                        }
                    } else pendingKeys+=char(ch);
                }
                if (!pendingKeys.empty()) {
                    board.rx_data=pendingKeys.front();
                    pendingKeys.erase(0,1);
                    board.rx_valid=1;
                }
            }
        }
        board.clk=0;
        board.eval();
        ctx.timeInc(50);
        bool received=board.rx_ready && board.rx_valid;
        if (cycle>=3 && board.tx_valid) {
            std::putchar(board.tx_data);
            std::fflush(stdout);
            if (test) output+=char(board.tx_data);
        }
        board.clk=1;
        board.eval();
        ctx.timeInc(50);
        if (received) board.rx_valid=0;
        if (test && cycle==200) break;
    }
    board.final();
    if (test && (output!="C7" || board.gpio_out!=7)) return 1;
    return 0;
}
