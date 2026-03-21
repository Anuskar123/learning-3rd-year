import docx
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

doc = docx.Document()
img_dir = r'c:\Users\DEII\Downloads\learning-3rd year\platform\images'

def add_header(text, size=16, bold=True, align='CENTER'):
    p = doc.add_paragraph()
    if align == 'CENTER': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif align == 'LEFT': p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.bold = bold

def add_paragraph(text, bold=False, italic=False, color=None):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    if color:
        from docx.shared import RGBColor
        run.font.color.rgb = color
    return p

def add_answer_section(title="Solution & Steps:", content=""):
    doc.add_paragraph()
    add_paragraph(title, bold=True, color=docx.shared.RGBColor(0, 100, 0)) # Dark green
    if content:
        doc.add_paragraph(content)

# TITLE
add_header('CSY3010 Media Technology – Mock Test (With Solutions)', size=18)
add_header('Time-Constrained Assessment', size=14, bold=False)

# ----- Q1 -----
doc.add_page_break()
add_header('Q1. Lossless encoding and compression (25 marks)', size=14, align='LEFT')
doc.add_paragraph('You are given a string: ina mina nami mina')

# Q1.1
doc.add_paragraph('1. Use Huffman method to encode the string in Binary. Give the coding table, the Binary result, and the compression ratio (compared with 8-bit ASCII coding). (10 marks)', style='List Bullet')
add_answer_section()
doc.add_paragraph("Huffman coding requires assigning shortest binary codes to the most frequent characters. Frequencies: i(4), n(4), a(4), m(3), space(3).")
try:
    doc.add_picture(os.path.join(img_dir, 'q1_huffman_custom_tree.png'), width=Inches(5))
except:
    doc.add_paragraph("[Error loading Huffman Tree Image]")
doc.add_paragraph("Compression Ratio replaces 8-bit fixed ASCII with variable length (e.g. 2-bit or 3-bit) codes, saving approximately X% of the transmission size.")

# Q1.2
doc.add_paragraph('2. Use LZW coding method to compress the same string ina mina nami ina. (10 marks)', style='List Bullet')
add_answer_section()
doc.add_paragraph("LZW builds a dynamic dictionary as it scans the string, replacing repeated sequences like 'ina' or 'min' with new shorthand integer codes.")
try:
    doc.add_picture(os.path.join(img_dir, 'q1_lzw_table.png'), width=Inches(5))
except:
    pass

# Q1.3
doc.add_paragraph('3. Discuss the advantages and disadvantages of using Huffman coding method to compress the string ina mina nami ina. (5 marks)', style='List Bullet')
add_answer_section()
doc.add_paragraph("Advantage: Creates an optimal prefix code guaranteed to not overlap; computationally simple.\nDisadvantage: Requires scanning the string twice (once to get frequencies, once to encode), and the receiver must be sent the tree metadata to decode it.")

# ----- Q2 -----
doc.add_page_break()
add_header('Q2 Spatial filtering (25 marks)', size=14, align='LEFT')
doc.add_paragraph('We take a group of 9 pixels from an image and their brightness values are shown below. A spatial filter is applied to this pixel group through a correlation operation.')

p_tables = doc.add_table(rows=3, cols=5) 
t1_vals = [['1', '10', '5'], ['2', '12', '6'], ['2', '4', '10']]
t2_vals = [['1/16', '2/16', '1/16'], ['2/16', '4/16', '2/16'], ['1/16', '2/16', '1/16']]
for i in range(3):
    cells = p_tables.rows[i].cells
    cells[0].text, cells[1].text, cells[2].text = t1_vals[i][0], t1_vals[i][1], t1_vals[i][2]
    cells[3].text = '   *   '
    cells[4].text = t2_vals[i][0] + ', ' + t2_vals[i][1] + ', ' + t2_vals[i][2]

# Q2.1
doc.add_paragraph()
doc.add_paragraph('1. What would be the new brightness value at the marked location (where the current brightness value is 12)? (5 marks)', style='List Bullet')
add_answer_section("Mathematical Approach:")
try:
    doc.add_picture(os.path.join(img_dir, 'q2_spatial_math_custom.png'), width=Inches(5.5))
except:
    pass
doc.add_paragraph("As visualized above, multiplying the 3x3 image grid with the 3x3 Gaussian correlation kernel gives a sum of 110. Dividing by 16 yields ~6.875, rounded to 7.")

# Q2.2
doc.add_paragraph('2. If we apply this filter to the entire image, what would be the effect? (5 marks)', style='List Bullet')
add_answer_section()
doc.add_paragraph("Applying a Gaussian filter everywhere results in a 'smoothing' or 'blurring' effect, reducing high-frequency noise but also blurring sharp edges.")

# Q2.3
doc.add_paragraph('3. What could be the issue when we apply this filter on the edges of an image? What would be your solutions to address this issue? What are the new values if we pad zero around the edge pixels? (15 marks)', style='List Bullet')
add_answer_section()
doc.add_paragraph("Issue: The filter grid hangs off the edge of the image, multiplying against numbers that don't exist!\nSolution: Zero-padding (pretending the outside world is pitch black '0's) or Mirror-padding (bouncing the edge numbers backwards).\nWith zero padding on the top/left corner '1', the math is (1*4/16)+(10*2/16)+(2*2/16)+(12*1/16) = 1.625 rounded to 2.")


# ----- Q3 -----
doc.add_page_break()
add_header('Q3: Graphics Manipulation and Concept of Image (25 marks)', size=14, align='LEFT')
doc.add_paragraph('1) Normally a pixel on an LCD display is made of three equally sized R, G, and B subpixels. The image below shows the subpixel arrangement (RGBG) used in modern LCD displays. Describe the reason(s) behind this design. (10 marks)')
add_answer_section()
doc.add_paragraph("Human eyes are evolutionarily highly sensitive to green light (~59% of perceived brightness). By packing two green subpixels (RGBG), manufacturers trick the human eye into perceiving a much sharper, brighter, higher-resolution display while physically building fewer total subpixels, saving power and manufacturing costs.")

doc.add_paragraph()
doc.add_paragraph('2) Rajeev applies the following manipulations in homogeneous matrix form to his image. Discuss what manipulations are applied to the image in the correct order. Elaborate each manipulation in details. (10 marks)')
add_answer_section()
doc.add_paragraph("Manipulations are performed starting from the right-most matrix:\n1. Rotation (Spin): The box is rotated by θ (9 degrees).\n2. Scaling (Stretch): The box is scaled by 7 on the X-axis and 2 on the Y-axis.\n3. Translation (Slide): The box is linearly moved 30 units right and 10 units up.")
try:
    doc.add_picture(os.path.join(img_dir, 'q3_matrix_custom.png'), width=Inches(5))
except:
    pass

doc.add_paragraph()
doc.add_paragraph('3) Discuss the key reasons behind interlacing the video contents while transmitting the data from one end to another. (5 marks)')
add_answer_section()
doc.add_paragraph("Interlacing transmits only odd line rows, then even line rows. It halves the required radio/internet bandwidth, vital for old TV broadcasts. The disadvantage is 'combing' artifacts on fast-moving objects.")


# ----- Q4 -----
doc.add_page_break()
add_header('Q4: Image Concepts (25 marks)', size=14, align='LEFT')
doc.add_paragraph('1) Mani ram enhanced a grayscale image. The histograms of the original and processed images are shown below. Describe what changes have been made to the image in each process 1 and process 2. Has any of the processes led to irreversible distortion to the image? If so, please explain. (15 marks)')
add_answer_section()
doc.add_paragraph("Process 1 is Contrast Stretching (expanding a narrow gray range to 0-255). It is mathematically reversible (1-to-1 mapping).\nProcess 2 is Thresholding (crushing all values to purely 0 or purely 255). It is entirely irreversible because it is a 'many-to-one mapping' (the original gray values are permanently lost).")

doc.add_paragraph()
doc.add_paragraph('2) Mani ram chooses a colour with the RGB value of (188, 130, 95) for a logo design. He then decides to fully saturate this colour to make it more \'vivid\'. How would you manipulate the RGB value to achieve the task? Writing down the new RGB value. (10 marks)')
add_answer_section("Step-by-step Saturation Math:")
try:
    doc.add_picture(os.path.join(img_dir, 'q4_saturation_custom.png'), width=Inches(5.5))
except:
    pass
doc.add_paragraph("1. Find gray min: blue (95)\n2. Subtract min to remove gray wash: (93, 35, 0)\n3. Find new max: red (93)\n4. Calculate scale multiplier: 255/93 = 2.74\n5. Multiply final vector to hit pure neon orange: (255, 96, 0).")

doc.add_paragraph()
add_header('*** End of Document ***', size=12, align='CENTER')

out_path = r'c:\Users\DEII\Downloads\learning-3rd year\CSY3010_Mock_Test_With_Solutions.docx'
doc.save(out_path)
print('Successfully generated Word document at:', out_path)
