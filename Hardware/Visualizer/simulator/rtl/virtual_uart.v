// Byte interface for a virtual terminal. One holding register per direction.
// Poll LSR[5] before writing. LSR[0] means a received byte is available.

module virtual_uart(
    input wire clk , reset, wr, rd, status,
    input wire [7:0] data,
    output wire [7:0] value,
    output reg [7:0] tx_data,
    output reg tx_valid,
    input wire tx_ready,
    input wire [7:0] rx_data,
    input wire rx_valid,
    output wire rx_ready
    );

    reg [7:0] rx_buf;
    reg full;
    wire pop = rd && !status;
    assign rx_ready = !full || pop;

    assign value = status ? {1'b0,!tx_valid,!tx_valid,4'b0,full} :
                   full ? rx_buf : 8'b0;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            tx_valid <= 0; tx_data <= 0;
            full <= 0; rx_buf <= 0;
        end else begin
            if (tx_ready) tx_valid <= 0;
            if (wr && (!tx_valid || tx_ready)) begin
                tx_data <= data;
                tx_valid <= 1;
            end
            if (pop) full <= 0;
            if (rx_ready && rx_valid) begin
                rx_buf <= rx_data;
                full <= 1;
            end
        end
    end
endmodule
