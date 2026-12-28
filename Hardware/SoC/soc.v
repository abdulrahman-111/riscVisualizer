// Virtual board. The boot image is a word-oriented readmemh file.
module C7SoC #(parameter IMAGE="boot.hex") (
    input wire clk,reset,
    input wire [31:0] gpio_in, output reg [31:0] gpio_out,

    input wire [7:0] rx_data, input wire rx_valid, output wire rx_ready,

    output wire [7:0] tx_data, output wire tx_valid, input wire tx_ready
);
    wire [31:0] pc, addr, wdata, rdata;
    wire [2:0] size;
    wire rd, wr, timer_irq;

    reg [31:0] memory [0:32767];

    initial if (IMAGE != "") $readmemh(IMAGE,memory);

    wire [31:0] instr = pc[31:17] == 15'h4000 ? memory[pc[16:2]] : 32'd0;

    wire timer;

    c7_core core(
        .clk(clk),.reset(reset),.pcF(pc),.instrF(instr),
        .aluResultM(addr),.storeDataM(wdata),.funct3M(size),.readDataM(rdata),
        .busRead(rd),.busWrite(wr),.timer_irq(timer_irq),.timerWrite(wr && timer)
        );

    wire ram ,uart ,gpio ,aligned ,mapped ;

    address_map decode(
        .addr(addr),.size(size),.wr(wr),.ram(ram),.uart(uart),
        .timer(timer),.gpio(gpio),.aligned(aligned),.mapped(mapped));


    wire write_ok = wr && aligned && mapped && !reset;

    wire [31:0] old_word = memory[addr[16:2]];

    wire [31:0] merged, loaded, timer_value;

    StoreUnit store(.old_W(old_word),.rs2(wdata),.sel(addr[1:0]),.funct3(size),.new_W(merged));
    LoadUnit load(.W(old_word),.sel(addr[1:0]),.funct3(size),.W_out(loaded));

    always @(posedge clk)
        if (write_ok && ram) memory[addr[16:2]] <= merged;

    always @(posedge clk or posedge reset)
        if (reset) gpio_out <= 0;
        else if (write_ok && gpio) gpio_out <= wdata;

    machine_timer ticks(clk,reset,write_ok && timer , addr, wdata , timer_value ,timer_irq );

    wire [7:0] byte_in;

    virtual_uart console(
        .clk(clk),.reset(reset),.wr(write_ok && uart),
        .rd(rd && uart),.status(addr[2]),.data(wdata[7:0]),.value(byte_in),
        .tx_data(tx_data),.tx_valid(tx_valid),.tx_ready(tx_ready),
        .rx_data(rx_data),.rx_valid(rx_valid),.rx_ready(rx_ready)
        );

    assign rdata = !rd ? 0 : ram ? loaded : timer ? timer_value :
                   gpio ? (addr[2] ? gpio_in : gpio_out) :
                   uart ? {{24{!size[2] && byte_in[7]}},byte_in} : 0;
endmodule
