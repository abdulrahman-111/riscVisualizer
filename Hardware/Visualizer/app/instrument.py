"""Studio's instrument panel. Draw exclusively from the selected RTL snapshot."""
from time import monotonic

from lab import BG, PANEL, LINE, FG, MUTED, MINT, RED, COLORS, STAGES, mix, decode


def palette(background, paper, ink, rule, secondary, green, alert, stages):
    colors = dict(zip([BG, PANEL, FG, LINE, MUTED, MINT, RED, *COLORS],
                      [background, paper, ink, rule, secondary, green, alert, *stages]))
    for key in [*COLORS, MINT, MUTED, RED]:
        for weight in (.05, .055, .084, .12, .13, .18, .19, .38, .4, .45, .55):
            colors[mix(key, t=weight)] = mix(colors[key], paper, weight)
    return colors


DAY = palette("#e9efee", "#ffffff", "#102721", "#bdccc8", "#526662", "#006447", "#b63221",
              ["#305b57", "#516452", "#af480f", "#006ca8", "#008057"])
NIGHT = palette("#1b2524", "#243230", "#f3f6ee", "#40544e", "#b3c5bf", "#86e2b6", "#ff9279",
                ["#c0ded3", "#b8cdbb", "#ffb076", "#76d5ef", "#88e3bf"])


class InstrumentPanel:
    def color(self, value):
        return (DAY if self.light else NIGHT).get(value, value)

    def button(self, x, y, w, label, fn, accent=None, h=39):
        self.box(x, y, w, h, accent or PANEL, accent or LINE, 5)
        self.text(x+w/2, y+h/2-1, label, PANEL if accent else FG, 15, True, "center")
        self.regions.append((x, y, w, h, fn))

    def header(self, views, programs):
        bar, white, dim = "#0d2824", "#fcfff8", "#c1d9cc"
        self.box(0, 0, 1440, 68, bar, "", 0)
        self.text(28, 32, "C7", "#c3fc57", 30, True)
        self.text(77, 32, "Studio", white, 30, True)
        self.line(245, 17, 245, 51, color="#517069")
        self.text(272, 32, self.name[:26], white, 18, True)
        self.line(536, 31, 541, 36, 546, 31, color=white, width=2)
        self.regions.append((255, 8, 310, 51, lambda: self.menu(programs, self.load)))

        def tool(x, w, label, fn, selected=False):
            if selected:
                self.box(x, 15, w, 38, "#c3fc57", "", 5)
            self.text(x+w/2, 33, label, bar if selected else dim, 16, True, "center")
            self.regions.append((x, 10, w, 48, fn))

        tool(564, 128, "↑  Load HEX", self.upload)
        self.sound_switch(756,33,dim)
        self.regions.append((16,10,216,48,self.start_intro))
        tool(823, 100, "Guided", lambda: self.mode(True), self.guided)
        tool(926, 100, "Manual", lambda: self.mode(False), not self.guided)
        self.line(1051, 19, 1051, 49, color="#517069")
        tool(1070, 102, "Dark" if self.light else "Light", lambda: self.set("light", not self.light))
        tool(1178, 146, "Full screen" if not self.full else "Exit full screen", self.fullscreen)
        tool(1340, 74, "Help", self.help)

        x = 24
        for view in views:
            if view == "Tasks" and self.program != "MiniOS":
                continue
            w = 108 if view in ("Pipeline", "Terminal", "Memory") else 85
            active = self.view == view
            self.text(x+w/2, 92, view, MINT if active else MUTED, 16, active, "center")
            if active:
                self.line(x+14, 113, x+w-14, 113, color=MINT, width=3)
            self.regions.append((x, 69, w, 47, lambda v=view: self.set("view", v)))
            x += w+5
        self.text(1011, 92, "Pop out UART  ↗", FG, 15, True, "e")
        self.regions.append((854, 70, 170, 45, self.popout))
        self.text(1070, 92, "C7 SoC  /  RV32I", MUTED, 14, mono=True)
        status = "History" if self.pos < len(self.frames)-1 else "Running" if self.running else "Paused"
        self.text(1396, 92, status, MINT if self.running else FG, 15, True, "e")

    def controls(self):
        f = self.f
        self.line(24, 815, 1416, 815)
        self.button(24, 833, 76, "Reset", self.reset)
        self.button(109, 833, 80, "‹  Back", lambda: self.move(-1))
        self.button(198, 833, 104, "Ⅱ  Pause" if self.running else "▶  Run", self.run, MINT)
        self.button(311, 833, 80, "Step  ›", lambda: self.move(1))
        self.button(408, 833, 96, self.speed+"  ▾", lambda: self.menu(
            ["1 Hz", "2 Hz", "8 Hz", "Turbo"], lambda n: self.set("speed", n)))
        events = ["Hazard", "Forward", "Stall", "Redirect", "Retire", "Read", "Write",
                  "RX", "UART", "Interrupt", "Return", "Trap"]
        if self.program == "MiniOS":
            events.append("Switch")
        self.button(521, 833, 147, "Next "+self.event.lower(), lambda: self.seek(self.event))
        self.button(670, 833, 42, "▾", lambda: self.menu(events, lambda n: self.set("event", n)))
        cpi = f"{f['cycle']/f['retired']:.2f}" if f["retired"] else "—"
        for i, (name, val) in enumerate([("Retired", f["retired"]), ("CPI", cpi),
                                         ("Stalls", f["stalls"]), ("Redirects", f["redirects"])]):
            x = 751+i*122
            self.text(x, 840, name, MUTED, 14)
            self.text(x, 863, val, FG, 17, True, mono=True)
        self.line(1230, 832, 1230, 874)
        self.text(1256, 840, "Cycle", MUTED, 14)
        self.text(1256, 863, f"{f['cycle']:,}", MINT, 22 if f["cycle"] < 10000000 else 17, True, mono=True)

    def diagram(self):
        f = self.f
        centers = [129, 329, 529, 729, 929]
        self.box(24, 151, 1010, 397)
        self.text(46, 178, "Live datapath", FG, 21, True)
        if self.program=="Pipeline" and self.guided:
            label = "Ⅱ  Pause" if self.running else "▶  Replay" if f["cycle"]>=68 else "▶  Play demo"
            self.button(848, 162, 165, label, self.run if self.running else self.play_pipeline, MINT, 32)
            self.text(827, 178, "8 Hz", MUTED, 14, anchor="e", mono=True)
        else:
            self.text(1011, 178, f"Completed bypass cycles   {f['bypasses']:,}", MUTED, 14, anchor="e")
        self.line(45, 202, 1012, 202)

        for i, x in enumerate(centers):
            uid, pc, word = self.p[i]
            selected = self.stage == i
            if i:
                self.line(x-100, 218, x-100, 307, dash=(2, 4))
                self.line(x-143, 359, x-62, 359, color=MUTED, arrow=True, width=1.6)
                self.box(x-105, 334, 10, 50, BG, MUTED, 2)
            self.regions.append((x-98, 207, 196, 198, lambda j=i: self.set("stage", j)))
            if selected:
                self.line(x-74, 202, x+74, 202, color=MINT, width=3)
            name = ["Fetch", "Decode", "Execute", "Memory", "Writeback"][i]
            self.text(x, 231, STAGES[i]+"   "+name, MINT if selected else FG, 17, True, "center", True)
            label = self.names[i].replace(",", ", ")
            self.text(x, 261, label, FG if uid else MUTED, min(17, 316//len(label)), True, "center", True)
            self.text(x, 285, f"0x{pc:08X}" if uid else "—", MUTED, 14, False, "center", True)

        # A sparse reference grid keeps the schematic legible on a projector.
        for x in range(53, 1010, 24):
            for y in range(313, 470, 24):
                self.line(x, y, x+1, y, color=LINE)

        # Route feedback to separate ALU input ports, even for a shared producer.
        for j, signal in enumerate(("fa", "fb")):
            src = f[signal]
            if not src:
                continue
            port = "AB"[j]
            value = f["operand"+port+"E"]
            dest = 504+50*j
            y = 451-29*j
            x = centers[src]+(-12 if j == 0 else 12)
            color = COLORS[src]
            path = (x, 396, x, y-9, x-9, y, dest+9, y, dest, y-9, dest, 403-11*j)
            self.line(*path, color=color, width=2.7, arrow=True)
            self.pulse(path, color)
            mid = (x+dest)/2
            short = str(value) if value < 10000 else f"{value:08X}"
            caption = f"{STAGES[src]} → {port}   {short}"
            width = 8.3*len(caption)+10
            self.box(mid-width/2, y-11, width, 22, PANEL, "", 0)
            self.text(mid, y-1, caption, color, 15, True, "center", True)

        hold, flush = f["stall"], f["redirectE"]
        hazard = "Hold PC" if hold else "Redirect PC" if flush else "Hazard unit"
        color = RED if hold or flush else MUTED
        feedback = (329, 400, 329, 434, 129, 434, 129, 400)
        self.line(*feedback, color=color, arrow=True, width=1.8)
        if hold or flush:
            self.pulse(feedback, color)
        self.box(160, 418, 138, 32, PANEL, color, 4)
        self.text(229, 433, hazard, color, 15, True, "center")

        for i, x in enumerate(centers):
            uid, _, word = self.p[i]
            bypass = i >= 3 and i in (f["fa"], f["fb"])
            active = self.stage == i
            color = (RED if (hold or flush) and i < 2 else
                     COLORS[i] if bypass else MINT if active else FG if uid else MUTED)
            if i == 2:
                coords = (470, 309, 589, 336, 589, 382, 470, 409, 470, 375, 488, 359, 470, 343)
                self.c.create_polygon(*self.xy(*coords), fill=self.color(color if uid else BG),
                                      outline=self.color(color), width=1.6*self.scale)
                ink = PANEL if uid else MUTED
                self.text(x+5, 346, "ALU", ink, 17, True, "center")
                value = f["aluResultE"]
                result = str(value) if value < 10000 else f"{value:08X}"
                self.text(x+5, 370, result if uid else "—", ink, 21 if len(result)<6 else 15, True, "center", True)
                continue

            for dx in range(-45, 46, 18):
                self.line(x+dx, 311, x+dx, 405, color=color, width=1.5)
            face = mix(color, t=.12) if active or bypass else PANEL
            self.c.create_rectangle(*self.xy(x-62,317,x+62,397), fill=self.color(face),
                                    outline=self.color(color), width=max(1,2*self.scale))
            title = ["PC + 4", "Registers", "", "RAM / IO", "Result"][i]
            sources = f"x{word>>15&31}"
            if (word & 127) in (35, 51, 99):
                sources += f"   x{word>>20&31}"
            elif (word & 127) in (55, 23, 111):
                sources = "—"
            if (word & 127)==115:
                sources = "System"
            result = f["resultW"]
            write = f"x{f['rdW']} ← {result}" if result < 10000 else f"x{f['rdW']} ← WB"
            sub = ["I-MEM", sources, "",
                   "Read" if f["busRead"] else "Write" if f["busWrite"] else "Pass",
                   write if f["regWriteW"] and f["rdW"] else "No write"][i]
            self.text(x, 343, title, color, 17, True, "center")
            self.text(x, 370, sub if uid else "—", color, 15, False, "center", True)
        self.stage_values()

    def stage_values(self):
        i, f = self.stage, self.f
        self.line(46, 478, 1012, 478)
        self.text(46, 501, ["Instruction fetch", "Register decode", "ALU operands", "Memory access",
                             "Register writeback"][i], FG, 17, True)
        uid, pc, word = self.p[i]
        self.text(46, 523, self.names[i], MUTED, 14, mono=True)
        fields = [
            [("PC", pc), ("Instruction", word), ("PC + 4", (pc+4)&0xffffffff)],
            [("Read A", f["data1D"]), ("Read B", f["data2D"]), ("Immediate", f["immD"])],
            [("Input A", f["srcAE"]), ("Input B", f["srcBE"]), ("ALU result", f["aluResultE"])],
            [("Address / ALU", f["aluResultM"]), ("Read data", f["readDataM"]), ("Store data", f["storeDataM"])],
            [("Destination", f["rdW"]), ("Write enable", int(f["regWriteW"] and f["rdW"]!=0)), ("Result", f["resultW"])]
        ]
        for j, (label, n) in enumerate(fields[i]):
            x = 360+j*225
            value = f"0x{n:08X}" if i != 4 or j == 2 else ("x" if not j else "")+str(n)
            self.text(x, 500, label, MUTED, 14)
            self.text(x, 523, value if uid else "—", MINT if j == 2 else FG, 17, True, mono=True)

    def scroll_history(self, delta):
        self.follow = False
        self.row_start = max(0, min(self.max_start, self.visible_row + delta))
        self.paint()

    def timeline(self):
        expanded = self.expanded and self.view == "Pipeline"
        top, count, columns = (151, 16, 20) if expanded else (564, 9, 13)
        self.box(24, top, 1010, 833-top)
        self.text(45, top+23, "Pipeline timeline", FG, 19, True)
        current = self.f["cycle"]
        frames = self.frames
        rows = {}
        for frame in frames:
            for i, (uid, pc, word) in enumerate(frame["pipe"]):
                if uid:
                    rows.setdefault(uid, (word, {}))[1][frame["cycle"]] = i
        ordered = sorted(rows.items())
        self.max_start = max(0, len(ordered)-count)
        if self.follow:
            self.row_start = max(0, sum(min(cells)<=current for _, (_, cells) in ordered)-count)
        first = self.visible_row = min(self.row_start, self.max_start)
        visible = ordered[first:first+count]
        earliest = frames[0]["cycle"]
        last = frames[-1]["cycle"]
        start = max(earliest, min(visible[0][1][1]))
        if self.follow:
            start = max(earliest, current-columns+1)
        if expanded:
            self.history_map(ordered, earliest, last, first, count)
        self.text(248, top+24, f"Rows {first+1}–{first+len(visible)} of {len(ordered)}", MUTED, 14, mono=True)
        self.button(460, top+8, 45, "↑", lambda:self.scroll_history(-count+3), h=31)
        self.button(509, top+8, 45, "↓", lambda:self.scroll_history(count-3), h=31)
        self.button(565, top+8, 110, "Following" if self.follow else "Follow",
                    lambda:self.set("follow",not self.follow), MINT if self.follow else None, h=31)
        if self.view=="Pipeline":
            self.button(685, top+8, 127, "Datapath" if expanded else "Expand",
                        lambda:self.set("expanded",not expanded), h=31)
        if expanded and self.program=="Pipeline" and self.guided:
            self.button(834,top+8,177,"Pause" if self.running else "Play demo",
                        self.run if self.running else self.play_pipeline,MINT,31)
        else:
            self.text(1010, top+23, "Scroll to browse", MUTED, 14, anchor="e")
        y0, step = (422,24) if expanded else (618,22)
        self.text(45,y0,"Instruction",MUTED,14)
        dx = 745/columns
        for j in range(columns):
            n = start+j
            x = 265+(j+.5)*dx
            self.text(x,y0,n,MINT if n==current else MUTED,
                      min(14,int(dx*1.45/len(str(n)))),n==current,"center",True)
            if earliest<=n<=last:
                self.regions.append((x-dx/2,y0-9,dx,(count+1)*step,lambda k=n:self.review(k)))
        for r,(uid,(word,cells)) in enumerate(visible):
            y = y0+(r+1)*step
            focus = cells.get(current)==self.stage
            self.line(45,y-step/2,1010,y-step/2)
            self.text(45,y,decode(word),MINT if focus else FG,14,focus,mono=True)
            for n,i in cells.items():
                if not start<=n<start+columns:
                    continue
                x = 265+(n-start+.5)*dx
                held = cells.get(n-1)==i
                fill = RED if held else MINT if n==current else mix(MUTED,t=.12)
                ink = PANEL if held or n==current else FG
                if not held and n==current and focus:
                    fill,ink = "#c3fc57","#102721"
                self.box(x-dx/2+1,y-step/2+1,dx-2,step-2,fill,"",0)
                self.text(x,y,STAGES[i]+("Ⅱ" if held else ""),ink,13,True,"center",True)

    def history_map(self, rows, earliest, last, first, count):
        """Keep the whole run visible and use the outline as a detail selector."""
        span = max(69 if self.program=="Pipeline" else 24, last-earliest+1)
        dx,dy = 963/span, 155/max(span,len(rows))
        self.text(46,214,"Full history",FG,16,True)
        self.text(171,214,"Select any point to inspect nearby instructions",MUTED,14)
        colors = [MUTED, COLORS[3], COLORS[2], MINT, FG]
        for i,name in enumerate(STAGES+["Hold"]):
            x = 624+64*i
            self.box(x,209,10,10,(colors+[RED])[i],"",0)
            self.text(x+14,214,name,FG,13)
        for i in range(0,span,max(5,(span+10)//11)):
            x = 46+i*dx
            self.line(x,244,x,399)
            self.text(x+3,236,str(earliest+i),MUTED,11,mono=True)
        for r,(_,(_,cells)) in enumerate(rows):
            for n,i in cells.items():
                x,y = 46+(n-earliest)*dx,244+r*dy
                fill = RED if cells.get(n-1)==i else colors[i]
                self.c.create_rectangle(*self.xy(x,y,x+dx,y+dy),fill=self.color(fill),outline="")
        x = 46+(self.f["cycle"]-earliest+.5)*dx
        self.line(x,244,x,399,color=MINT,dash=(3,2))
        self.c.create_rectangle(*self.xy(45,244+first*dy,1010,244+(first+count)*dy),
                                outline=self.color(MINT),width=2)
        indices = {uid:r for r,(uid,_) in enumerate(rows)}
        for j,frame in enumerate(self.frames):
            row = indices[frame["pipe"][0][0]]
            self.regions.append((46+j*dx,244,dx,155,lambda k=row:self.scroll_history(
                k-self.visible_row-count//2)))

    def rate_panel(self):
        """Compare the first pass with a theoretical five-tick serial schedule."""
        f = self.f
        n = min(68, f["cycle"])
        retired = min(64, f["retired"])
        serial = n//5
        self.text(1071, 230, "Instructions completed", FG, 18, True)
        self.text(1394, 230, f"C{n:02}", MUTED, 15, True, "e", True)
        for j, (label, count, color) in enumerate([
                ("C7 pipeline", retired, MINT), ("Serial model", serial, COLORS[3])]):
            y = 263+j*58
            self.text(1071, y, label, FG, 16)
            self.text(1394, y, f"{count} / 64", color, 17, True, "e", True)
            self.box(1071, y+16, 320, 13, LINE, "", 0)
            if count:
                self.box(1071, y+16, count*5, 13, color, "", 0)
            for k in range(1, 8):
                self.line(1071+k*40, y+16, 1071+k*40, y+29, color=PANEL)
        self.text(1071, 376, "Serial model: five cycles per instruction.", MUTED, 14)
        self.line(1071, 395, 1394, 395)
        self.text(1071, 418, "Sum of squares", FG, 18, True)
        if f["cycle"]>68:
            self.text(1071, 460, "First pass complete. Reset to replay.", MUTED, 15)
            return
        for i, (label, value) in enumerate([
            ("x1   Current square", f["regs"][1]), ("x2   Running sum", f["regs"][2]),
            ("Instructions / cycle", f"{retired/n:.2f}" if n else "—")]):
            self.text(1071, 450+i*34, label, MUTED, 15, mono=True)
            self.text(1394, 450+i*34, f"{value:,}" if isinstance(value,int) else value, FG, 18, True, "e", True)

    def hazard_panel(self):
        f = self.f
        if f["redirectE"]:
            title = "Trap redirect" if f["trapE"] else "Control redirect"
            details = ["Clear IF and ID on the next edge.", f"Next PC   0x{f['targetE']:08X}"]
        elif f["stall"]:
            title = "Load-use stall"
            details = [f"Decode needs x{f['rdE']} from the load.", "Hold the PC and IF/ID for one cycle."]
        elif f["fa"] or f["fb"]:
            title = "Data forwarding"
            details = []
            for port, key, shift in [("A", "fa", 15), ("B", "fb", 20)]:
                src = f[key]
                if src:
                    reg = (self.p[2][2] >> shift) & 31
                    value = f["operand"+port+"E"]
                    details.append(f"{STAGES[src]} → {port}     x{reg} = 0x{value:08X}")
        else:
            title = "Clear pipeline"
            details = ["No stall, redirect or bypass."]
        self.text(1071, 232, title, RED if f["stall"] or f["redirectE"] else FG, 19, True)
        for i, line in enumerate(details):
            self.text(1072, 260+i*22, line, FG, 15, mono=True)
        self.line(1072, 304, 1394, 304)
        self.text(1072, 325, "Signal history", MUTED, 15, True)
        # Only include contiguous samples up to the cursor. A fast seek can
        # discard earlier samples, so leave unknown history blank.
        frames = self.frames[max(0, self.pos-10):self.pos+1]
        start = max(0, f["cycle"]-10)
        history = (f"Cycle {f['cycle']}" if len(frames)==1 else
                   f"Cycles {frames[0]['cycle']} – {f['cycle']}")
        self.text(1394, 325, history, MUTED, 13, anchor="e", mono=True)
        signals = [("Bypass A", "fa"), ("Bypass B", "fb"), ("loadUse", "stall"),
                   ("pcWrite", "pcWrite"), ("ifIdWrite", "ifIdWrite"),
                   ("flushD", "flushD"), ("flushE", "flushE"), ("redirectE", "redirectE")]
        x0 = 1164
        for j in range(12):
            self.line(x0+j*17, 345, x0+j*17, 533, dash=(2, 3))
        for r, (label, key) in enumerate(signals):
            y = 355+24*r
            value = f[key]
            bypass = key in ("fa", "fb")
            color = COLORS[value] if bypass and value else RED if value and key in ("stall","flushD","flushE","redirectE") else MINT
            self.text(1072, y, label, FG, 14, mono=True)
            self.text(1395, y, STAGES[value] if bypass and value else str(value),
                      color if value else MUTED, 14, True, "e", True)
            points = []
            for frame in frames:
                x = x0+(frame["cycle"]-start)*17
                level = y-5 if frame[key] else y+5
                points.extend((x, level, x+17, level))
            self.line(*points, color=color if any(frame[key] for frame in frames) else MUTED, width=1.7)


    def pulse(self, path, color):
        """Play one short pulse along the wire, behind its static signal label."""
        if self.running and self.speed in ("Turbo", "8 Hz"):
            return
        coords = self.xy(*path)
        pairs = list(zip(coords[::2], coords[1::2]))
        segments = []
        total = 0
        for (x, y), (u, v) in zip(pairs, pairs[1:]):
            length = ((u-x)**2 + (v-y)**2)**0.5
            segments.append((total, length, x, y, u-x, v-y))
            total += length
        dot = self.c.create_oval(0,0,0,0,fill=self.color(color),outline=self.color(PANEL))
        start = monotonic()
        duration = .38 if self.running else .74
        radius = self.scale*4.7

        def animate():
            # Repainting replaces the canvas items. Never advance simulation time.
            if not self.c.type(dot):
                return
            progress = (monotonic()-start)/duration
            if progress >= 1:
                self.c.delete(dot)
                return
            distance = total*progress
            for offset, length, x, y, dx, dy in segments:
                if distance <= offset+length:
                    fraction = (distance-offset)/length
                    x, y = x+dx*fraction, y+dy*fraction
                    self.c.coords(dot, x-radius, y-radius, x+radius, y+radius)
                    break
            self.c.after(16, animate)
        animate()

    def nav(self, x, y, w, label, active, fn):
        self.button(x, y, w, label, fn, MINT if active else None, h=36)
