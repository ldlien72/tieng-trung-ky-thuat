/* Additional conversation scenarios (textbook + Excel/bonus, labeled bổ sung) */
(function(w){
  function L(zh,py,vi,extra){ return Object.assign({zh:zh,py:py,vi:vi}, extra||{}); }
  function N(npc, expect, hint, tips){
    const npcs=Array.isArray(npc)?npc:[npc];
    return {npc:npcs[0], npcs:npcs, expect:expect, hint:hint||'', tipFormal:(tips&&tips.formal)||'', tipColloquial:(tips&&tips.colloq)||''};
  }
  const MORE=[
    {
      id:'thu-may', title:'Hỏi thứ trong tuần', title_zh:'今天星期几', level:2, src:'textbook', lesson:4, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('今天星期几？','Jīntiān xīngqī jǐ?','Hôm nay thứ mấy?'),[
          L('今天星期二。','Jīntiān xīngqī’èr.','Hôm nay thứ ba.',{tags:['textbook'],next:'end'}),
          L('星期二。','Xīngqī’èr.','Thứ ba.',{tags:['colloquial'],next:'end'}),
          L('今天星期一。','Jīntiān xīngqīyī.','Hôm nay thứ hai.',{tags:['textbook'],next:'end'}),
          L('我不知道。','Wǒ bù zhīdào.','Tôi không biết.',{tags:['textbook'],next:'end'})
        ],'Trả lời hôm nay thứ mấy (theo mẫu Bài 4).')
      }
    },
    {
      id:'hoc-o-dau', title:'Bạn học ở đâu?', title_zh:'你在哪儿学习', level:3, src:'textbook', lesson:12, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('你在哪儿学习汉语？','Nǐ zài nǎr xuéxí Hànyǔ?','Bạn học tiếng Hán ở đâu?'),[
          L('在北京语言大学。','Zài Běijīng Yǔyán Dàxué.','Ở Đại học Ngôn ngữ Bắc Kinh.',{tags:['textbook'],next:'s2'}),
          L('在北京。','Zài Běijīng.','Ở Bắc Kinh.',{tags:['colloquial'],next:'s2'})
        ],'Nói nơi học (theo Bài 12).'),
        s2:N(L('你们的老师怎么样？','Nǐmen de lǎoshī zěnmeyàng?','Thầy cô của các bạn thế nào?'),[
          L('很好！','Hěn hǎo!','Rất tốt!',{tags:['textbook'],next:'end'}),
          L('很好。','Hěn hǎo.','Rất tốt.',{tags:['textbook'],next:'end'}),
          L('不太好。','Bú tài hǎo.','Không tốt lắm.',{tags:['textbook'],next:'end'})
        ],'Nhận xét về thầy cô.')
      }
    },
    {
      id:'nang-nhe', title:'Hành lý nặng không?', title_zh:'这个箱子很重', level:4, src:'textbook', lesson:13, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('你的重不重？','Nǐ de zhòng bu zhòng?','Của bạn có nặng không?'),[
          L('这个黑的很重。','Zhè ge hēi de hěn zhòng.','Cái màu đen này rất nặng.',{tags:['textbook'],next:'s2'}),
          L('很重。','Hěn zhòng.','Rất nặng.',{tags:['colloquial'],next:'s2'}),
          L('不重。','Bù zhòng.','Không nặng.',{tags:['colloquial'],next:'s2'}),
          L('比较轻。','Bǐjiào qīng.','Tương đối nhẹ.',{tags:['textbook'],next:'s2'})
        ],'Nói hành lý nặng hay nhẹ (Bài 13).'),
        s2:N(L('这个是你的吗？','Zhè ge shì nǐ de ma?','Cái này là của bạn à?'),[
          L('是我的。','Shì wǒ de.','Là của tôi.',{tags:['textbook'],next:'end'}),
          L('不是，是朋友的。','Bú shì, shì péngyou de.','Không, là của bạn tôi.',{tags:['textbook'],next:'end'}),
          L('对。','Duì.','Đúng.',{tags:['colloquial'],next:'end'})
        ],'Xác nhận của ai.')
      }
    },
    {
      id:'gioi-thieu-ban', title:'Giới thiệu bạn mới', title_zh:'我先介绍一下儿', level:3, src:'textbook', lesson:11, topic:'intro',
      start:'s1',
      nodes:{
        s1:N(L('我先介绍一下儿，这位是王教授。','Wǒ xiān jièshào yíxiàr, zhè wèi shì Wáng jiàoshòu.','Tôi xin giới thiệu một chút, đây là giáo sư Vương.'),[
          L('欢迎您，王教授。','Huānyíng nín, Wáng jiàoshòu.','Hoan nghênh ngài, giáo sư Vương.',{tags:['formal','textbook'],next:'s2'}),
          L('您好！','Nín hǎo!','Chào ngài!',{tags:['formal'],next:'s2'}),
          L('老师好！','Lǎoshī hǎo!','Chào thầy/cô!',{tags:['formal'],next:'s2'})
        ],'Chào giáo sư cho lịch sự.',{formal:'Dùng 您 / 欢迎您 với giáo sư.',colloq:''}),
        s2:N([L('谢谢！','Xièxie!','Cảm ơn!'),L('谢谢您！','Xièxie nín!','Cảm ơn ngài!')],[
          L('不客气！','Bú kèqi!','Không có gì!',{tags:['textbook'],next:'end'}),
          L('不客气。','Bú kèqi.','Không có gì.',{tags:['textbook'],next:'end'})
        ],'Đáp lại lời cảm ơn.')
      }
    },
    {
      id:'nghe-noi-doc-viet', title:'Nghe nói dễ, đọc viết khó', title_zh:'读和写很难', level:4, src:'textbook', lesson:12, topic:'daily',
      start:'s1',
      nodes:{
        s1:N(L('你觉得学习汉语难吗？','Nǐ juéde xuéxí Hànyǔ nán ma?','Bạn thấy học tiếng Hán có khó không?'),[
          L('我觉得语法不太难。','Wǒ juéde yǔfǎ bú tài nán.','Tôi thấy ngữ pháp không khó lắm.',{tags:['textbook'],next:'end'}),
          L('听和说也比较容易，但是读和写很难。','Tīng hé shuō yě bǐjiào róngyì, dànshì dú hé xiě hěn nán.','Nghe và nói cũng tương đối dễ, nhưng đọc và viết rất khó.',{tags:['textbook'],next:'end'}),
          L('不太难。','Bú tài nán.','Không khó lắm.',{tags:['colloquial'],next:'end'}),
          L('很难。','Hěn nán.','Rất khó.',{tags:['textbook'],next:'end'})
        ],'Nói cảm nhận học tiếng Hán (Bài 12).')
      }
    },

    /* ===== Factory / technical — only attested textbook + Excel words, labeled bổ sung ===== */
    {
      id:'bao-tri', title:'Bảo trì / sửa máy', title_zh:'请维修机器', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 维修 (Excel HSK 4), 保养 (HSK 5), 机器/设备 (bổ sung giáo trình).',
      start:'s1',
      nodes:{
        s1:N([
          L('机器怎么样？要维修吗？','Jīqì zěnmeyàng? Yào wéixiū ma?','Máy thế nào? Có cần sửa không?'),
          L('设备要保养吗？','Shèbèi yào bǎoyǎng ma?','Thiết bị có cần bảo trì không?')
        ],[
          L('要维修。','Yào wéixiū.','Cần sửa chữa.',{tags:['bosung'],next:'s2'}),
          L('要保养。','Yào bǎoyǎng.','Cần bảo trì.',{tags:['bosung'],next:'s2'}),
          L('机器有故障。','Jīqì yǒu gùzhàng.','Máy có lỗi. (故障: Excel HSK 6)',{tags:['bosung'],next:'s2'}),
          L('不要。','Bú yào.','Không cần.',{tags:['textbook'],next:'end'})
        ],'Nói máy cần sửa / bảo trì hay không.'),
        s2:N([
          L('好的，我看一下。','Hǎo de, wǒ kàn yíxià.','Được, tôi xem một chút.'),
          L('没问题，我检查一下。','Méi wèntí, wǒ jiǎnchá yíxià.','Không sao, tôi kiểm tra một chút.')
        ],[
          L('谢谢！','Xièxie!','Cảm ơn!',{tags:['textbook'],next:'end'}),
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'end'}),
          L('行。','Xíng.','Được.',{tags:['bosung','colloquial'],next:'end'})
        ],'Cảm ơn hoặc đồng ý.')
      }
    },
    {
      id:'an-toan', title:'An toàn phân xưởng', title_zh:'请注意安全', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 注意、安全 (Excel HSK 2–3), 危险 (HSK 3).',
      start:'s1',
      nodes:{
        s1:N([
          L('请注意安全。','Qǐng zhùyì ānquán.','Xin hãy chú ý an toàn.'),
          L('这儿很危险，请注意。','Zhèr hěn wēixiǎn, qǐng zhùyì.','Ở đây rất nguy hiểm, xin hãy chú ý.')
        ],[
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'s2'}),
          L('知道了。','Zhīdào le.','Biết rồi.',{tags:['textbook','colloquial'],next:'s2'}),
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'s2'})
        ],'Xác nhận đã hiểu nhắc nhở an toàn.'),
        s2:N(L('车间现在安全吗？','Chējiān xiànzài ānquán ma?','Phân xưởng hiện có an toàn không?'),[
          L('安全。','Ānquán.','An toàn.',{tags:['bosung'],next:'end'}),
          L('很安全。','Hěn ānquán.','Rất an toàn.',{tags:['bosung'],next:'end'}),
          L('这儿很危险。','Zhèr hěn wēixiǎn.','Ở đây rất nguy hiểm.',{tags:['bosung'],next:'end'}),
          L('请注意安全。','Qǐng zhùyì ānquán.','Xin hãy chú ý an toàn.',{tags:['bosung'],next:'end'})
        ],'Báo tình trạng an toàn.')
      }
    },
    {
      id:'loi-chuong-trinh', title:'Lỗi chương trình / màn hình', title_zh:'程序有故障', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 程序、屏幕、故障、启动、运行、设置、说明书 (Excel) để nói về sự cố điều khiển / màn hình — không bịa thuật ngữ ngoài tệp.',
      start:'s1',
      nodes:{
        s1:N([
          L('机器不能启动，怎么了？','Jīqì bù néng qǐdòng, zěnme le?','Máy không khởi động được, sao vậy?'),
          L('现在不能运行吗？','Xiànzài bù néng yùnxíng ma?','Bây giờ không chạy được à?')
        ],[
          L('程序有故障。','Chéngxù yǒu gùzhàng.','Chương trình có lỗi.',{tags:['bosung'],next:'s2'}),
          L('屏幕有问题。','Píngmù yǒu wèntí.','Màn hình có vấn đề.',{tags:['bosung'],next:'s2'}),
          L('不能启动。','Bù néng qǐdòng.','Không khởi động được.',{tags:['bosung'],next:'s2'}),
          L('不能运行。','Bù néng yùnxíng.','Không chạy được.',{tags:['bosung'],next:'s2'})
        ],'Báo lỗi chương trình, màn hình hoặc không khởi động được.'),
        s2:N([
          L('请看说明书。','Qǐng kàn shuōmíngshū.','Xin hãy xem hướng dẫn sử dụng.'),
          L('请检查设置。','Qǐng jiǎnchá shèzhì.','Xin hãy kiểm tra cài đặt.')
        ],[
          L('好的，我看一下。','Hǎo de, wǒ kàn yíxià.','Được, tôi xem một chút.',{tags:['colloquial'],next:'end'}),
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'end'}),
          L('我检查一下。','Wǒ jiǎnchá yíxià.','Tôi kiểm tra một chút.',{tags:['bosung'],next:'end'})
        ],'Đồng ý xem hướng dẫn hoặc kiểm tra cài đặt.')
      }
    },
    {
      id:'nguon-cong-tac', title:'Nguồn điện và công tắc', title_zh:'电源有问题吗？', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 电源 (HSK 4), 开关 (HSK 6), 检查, 坏了 (坏 HSK 1 + 了).',
      start:'s1',
      nodes:{
        s1:N([
          L('电源有问题吗？','Diànyuán yǒu wèntí ma?','Nguồn điện có vấn đề không?'),
          L('请检查电源。','Qǐng jiǎnchá diànyuán.','Xin hãy kiểm tra nguồn điện.')
        ],[
          L('电源有问题。','Diànyuán yǒu wèntí.','Nguồn điện có vấn đề.',{tags:['bosung'],next:'s2'}),
          L('开关坏了。','Kāiguān huài le.','Công tắc hỏng rồi.',{tags:['bosung'],next:'s2'}),
          L('没有问题。','Méiyǒu wèntí.','Không có vấn đề.',{tags:['bosung'],next:'s2'}),
          L('我检查一下。','Wǒ jiǎnchá yíxià.','Tôi kiểm tra một chút.',{tags:['bosung'],next:'s2'})
        ],'Báo nguồn điện / công tắc.'),
        s2:N(L('要更换吗？','Yào gēnghuàn ma?','Có cần thay không? (更换: Excel HSK 5)'),[
          L('要更换。','Yào gēnghuàn.','Cần thay.',{tags:['bosung'],next:'end'}),
          L('要。','Yào.','Cần.',{tags:['colloquial'],next:'end'}),
          L('不要。','Bú yào.','Không cần.',{tags:['textbook'],next:'end'}),
          L('我看一下。','Wǒ kàn yíxià.','Tôi xem đã.',{tags:['colloquial'],next:'end'})
        ],'Trả lời có cần thay không.')
      }
    },
    {
      id:'tin-hieu', title:'Kiểm tra tín hiệu vào / ra', title_zh:'请检查输入和输出信号', level:5, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 输入 (HSK 3), 输出 (HSK 4+), 信号 (HSK 2), 检查, 控制 (HSK 3).',
      start:'s1',
      nodes:{
        s1:N(L('请检查输入和输出信号。','Qǐng jiǎnchá shūrù hé shūchū xìnhào.','Xin hãy kiểm tra tín hiệu vào và ra.'),[
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'s2'}),
          L('好，我检查一下。','Hǎo, wǒ jiǎnchá yíxià.','Được, tôi kiểm tra một chút.',{tags:['bosung'],next:'s2'}),
          L('行。','Xíng.','Được.',{tags:['bosung','colloquial'],next:'s2'})
        ],'Nhận việc kiểm tra tín hiệu.'),
        s2:N(L('信号怎么样？','Xìnhào zěnmeyàng?','Tín hiệu thế nào?'),[
          L('信号有问题。','Xìnhào yǒu wèntí.','Tín hiệu có vấn đề.',{tags:['bosung'],next:'end'}),
          L('输入有问题。','Shūrù yǒu wèntí.','Tín hiệu vào có vấn đề.',{tags:['bosung'],next:'end'}),
          L('输出有问题。','Shūchū yǒu wèntí.','Tín hiệu ra có vấn đề.',{tags:['bosung'],next:'end'}),
          L('没有问题。','Méiyǒu wèntí.','Không có vấn đề.',{tags:['bosung'],next:'end'}),
          L('很好。','Hěn hǎo.','Rất tốt.',{tags:['textbook'],next:'end'})
        ],'Báo kết quả kiểm tra tín hiệu.')
      }
    },
    {
      id:'gap-ky-su', title:'Gặp kỹ sư Trung Quốc', title_zh:'工程师在吗？', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 工程师 (Excel HSK 4+), 技术员 (bổ sung giáo trình), mẫu câu Bài 10 “……在吗?”.',
      start:'s1',
      nodes:{
        s1:N(L('请问，工程师在吗？','Qǐngwèn, gōngchéngshī zài ma?','Xin hỏi, kỹ sư có ở đây không?'),[
          L('在。','Zài.','Có ở đây.',{tags:['colloquial'],next:'s2'}),
          L('他在。','Tā zài.','Anh ấy có ở đây.',{tags:['textbook'],next:'s2'}),
          L('他不在。','Tā bú zài.','Anh ấy không có ở đây.',{tags:['textbook'],next:'s3'}),
          L('请等一下。','Qǐng děng yíxià.','Xin chờ một chút.',{tags:['bosung'],next:'s2'})
        ],'Trả lời kỹ sư có ở không.'),
        s2:N(L('您好，我是技术员。机器有故障。','Nín hǎo, wǒ shì jìshùyuán. Jīqì yǒu gùzhàng.','Chào ngài, tôi là kỹ thuật viên. Máy có lỗi. — bạn đóng vai kỹ sư.'),[
          L('好的，我看一下。','Hǎo de, wǒ kàn yíxià.','Được, tôi xem một chút.',{tags:['colloquial'],next:'end'}),
          L('没问题。','Méi wèntí.','Không sao / được thôi.',{tags:['bosung','colloquial'],next:'end'}),
          L('请告诉我。','Qǐng gàosù wǒ.','Xin hãy nói cho tôi biết.',{tags:['bosung'],next:'end'})
        ],'Đáp lại với tư cách kỹ sư.'),
        s3:N(L('他什么时候来？','Tā shénme shíhou lái?','Anh ấy khi nào đến?'),[
          L('我不知道。','Wǒ bù zhīdào.','Tôi không biết.',{tags:['textbook'],next:'end'}),
          L('请等一下。','Qǐng děng yíxià.','Xin chờ một chút.',{tags:['bosung'],next:'end'}),
          L('明天来。','Míngtiān lái.','Ngày mai đến.',{tags:['textbook'],next:'end'})
        ],'Nói khi nào kỹ sư đến, hoặc không biết.')
      }
    },
    {
      id:'hop-khach', title:'Họp với khách / công ty', title_zh:'我们谈谈合同和价格', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 客户、会议、合同、价格 (Excel) và câu công ty Bài 15.',
      start:'s1',
      nodes:{
        s1:N([
          L('今天我们开会吧。','Jīntiān wǒmen kāihuì ba.','Hôm nay chúng ta họp nhé.'),
          L('客户在这儿。','Kèhù zài zhèr.','Khách hàng ở đây.')
        ],[
          L('好的。','Hǎo de.','Được ạ.',{tags:['colloquial'],next:'s2'}),
          L('好。','Hǎo.','Được.',{tags:['colloquial'],next:'s2'}),
          L('欢迎您！','Huānyíng nín!','Hoan nghênh ngài!',{tags:['formal','textbook'],next:'s2'})
        ],'Đồng ý họp hoặc chào khách.'),
        s2:N(L('我们谈谈合同和价格吧。','Wǒmen tántan hétong hé jiàgé ba.','Chúng ta bàn hợp đồng và giá nhé. (谈谈 / 合同 / 价格)'),[
          L('好的。价格怎么样？','Hǎo de. Jiàgé zěnmeyàng?','Được. Giá thế nào?',{tags:['bosung'],next:'s3'}),
          L('合同有问题吗？','Hétong yǒu wèntí ma?','Hợp đồng có vấn đề không?',{tags:['bosung'],next:'s3'}),
          L('行。','Xíng.','Được.',{tags:['bosung','colloquial'],next:'s3'})
        ],'Bắt đầu nói về giá hoặc hợp đồng.'),
        s3:N(L('不太贵。你们觉得怎么样？','Bú tài guì. Nǐmen juéde zěnmeyàng?','Không đắt lắm. Các vị thấy thế nào?'),[
          L('不太贵。','Bú tài guì.','Không đắt lắm.',{tags:['textbook'],next:'end'}),
          L('太贵了。','Tài guì le.','Đắt quá.',{tags:['textbook','colloquial'],next:'end'}),
          L('很便宜。','Hěn piányi.','Rất rẻ.',{tags:['bosung'],next:'end'}),
          L('我们看一下合同。','Wǒmen kàn yíxià hétong.','Chúng tôi xem hợp đồng đã.',{tags:['bosung'],next:'end'})
        ],'Nhận xét giá hoặc đề nghị xem hợp đồng.')
      }
    },
    {
      id:'linh-kien-kho', title:'Linh kiện trong kho', title_zh:'仓库有零件吗？', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 仓库 (HSK 6), 零件 (bổ sung + Excel), 更换 (HSK 5).',
      start:'s1',
      nodes:{
        s1:N(L('仓库有零件吗？','Cāngkù yǒu língjiàn ma?','Kho có linh kiện không?'),[
          L('有。','Yǒu.','Có.',{tags:['textbook'],next:'s2'}),
          L('有啊。','Yǒu a.','Có chứ.',{tags:['colloquial','textbook'],next:'s2'}),
          L('没有。','Méiyǒu.','Không có.',{tags:['bosung'],next:'end'}),
          L('我看一下。','Wǒ kàn yíxià.','Tôi xem đã.',{tags:['colloquial'],next:'s2'})
        ],'Trả lời kho có linh kiện không.'),
        s2:N(L('要更换几个？','Yào gēnghuàn jǐ ge?','Cần thay mấy cái?'),[
          L('要两个。','Yào liǎng ge.','Cần hai cái.',{tags:['textbook'],next:'end'}),
          L('要一个。','Yào yí ge.','Cần một cái.',{tags:['textbook'],next:'end'}),
          L('要五个。','Yào wǔ ge.','Cần năm cái.',{tags:['textbook'],next:'end'})
        ],'Nói số lượng cần thay.')
      }
    },
    {
      id:'nhiet-ap-toc', title:'Nhiệt độ, áp lực, tốc độ', title_zh:'温度怎么样？', level:4, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 温度 (HSK 2), 压力 (HSK 3), 速度 (HSK 4), 怎么样.',
      start:'s1',
      nodes:{
        s1:N([
          L('温度怎么样？','Wēndù zěnmeyàng?','Nhiệt độ thế nào?'),
          L('压力怎么样？','Yālì zěnmeyàng?','Áp lực thế nào?')
        ],[
          L('很好。','Hěn hǎo.','Rất tốt.',{tags:['textbook'],next:'s2'}),
          L('有问题。','Yǒu wèntí.','Có vấn đề.',{tags:['bosung'],next:'s2'}),
          L('不太好。','Bú tài hǎo.','Không tốt lắm.',{tags:['textbook'],next:'s2'}),
          L('我检查一下。','Wǒ jiǎnchá yíxià.','Tôi kiểm tra một chút.',{tags:['bosung'],next:'s2'})
        ],'Báo nhiệt độ hoặc áp lực.'),
        s2:N(L('速度呢？','Sùdù ne?','Còn tốc độ thì sao? (呢)'),[
          L('很好。','Hěn hǎo.','Rất tốt.',{tags:['textbook'],next:'end'}),
          L('速度有问题。','Sùdù yǒu wèntí.','Tốc độ có vấn đề.',{tags:['bosung'],next:'end'}),
          L('不太好。','Bú tài hǎo.','Không tốt lắm.',{tags:['textbook'],next:'end'})
        ],'Báo thêm về tốc độ.')
      }
    },
    {
      id:'giao-ca-ky', title:'Giao ca kỹ thuật', title_zh:'今天工作怎么样？', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 上班/下班/加班, 运行, 班长, 同事 — bổ sung.',
      start:'s1',
      nodes:{
        s1:N([
          L('你下班了吗？今天工作怎么样？','Nǐ xiàbān le ma? Jīntiān gōngzuò zěnmeyàng?','Bạn tan ca chưa? Công việc hôm nay thế nào?'),
          L('班长，今天怎么样？','Bānzhǎng, jīntiān zěnmeyàng?','Tổ trưởng, hôm nay thế nào?')
        ],[
          L('很好。机器运行很好。','Hěn hǎo. Jīqì yùnxíng hěn hǎo.','Rất tốt. Máy chạy rất tốt.',{tags:['bosung'],next:'s2'}),
          L('很忙。要加班。','Hěn máng. Yào jiābān.','Rất bận. Phải tăng ca.',{tags:['bosung'],next:'s2'}),
          L('机器有故障。','Jīqì yǒu gùzhàng.','Máy có lỗi.',{tags:['bosung'],next:'s2'}),
          L('不太忙。','Bú tài máng.','Không bận lắm.',{tags:['textbook'],next:'s2'})
        ],'Báo tình hình ca làm việc.'),
        s2:N(L('好。同事知道吗？','Hǎo. Tóngshì zhīdào ma?','Được. Đồng nghiệp biết chưa?'),[
          L('知道了。','Zhīdào le.','Biết rồi.',{tags:['colloquial'],next:'end'}),
          L('我告诉他们。','Wǒ gàosù tāmen.','Tôi nói với họ.',{tags:['bosung'],next:'end'}),
          L('他们很忙。','Tāmen hěn máng.','Họ rất bận.',{tags:['textbook'],next:'end'})
        ],'Nói đã báo đồng nghiệp chưa.')
      }
    },
    {
      id:'yeu-cau-giup', title:'Nhờ đồng nghiệp hỗ trợ', title_zh:'请帮我看一下', level:3, src:'bosung', lesson:null, topic:'factory',
      note:'Dùng 帮 / 帮忙 (HSK 1), 看一下, 工具 (HSK 4+), 设备.',
      start:'s1',
      nodes:{
        s1:N(L('设备有问题。请帮我看一下。','Shèbèi yǒu wèntí. Qǐng bāng wǒ kàn yíxià.','Thiết bị có vấn đề. Xin hãy giúp tôi xem một chút.'),[
          L('好的，没问题。','Hǎo de, méi wèntí.','Được, không sao.',{tags:['colloquial'],next:'s2'}),
          L('好，我看一下。','Hǎo, wǒ kàn yíxià.','Được, tôi xem đã.',{tags:['colloquial'],next:'s2'}),
          L('行。','Xíng.','Được.',{tags:['bosung','colloquial'],next:'s2'}),
          L('稍等，我很忙。','Shāo děng, wǒ hěn máng.','Chờ chút, tôi đang bận. (等: Bài 9)',{tags:['colloquial'],next:'s2'})
        ],'Nhận lời giúp hoặc xin chờ.'),
        s2:N(L('有工具吗？','Yǒu gōngjù ma?','Có dụng cụ không?'),[
          L('有。','Yǒu.','Có.',{tags:['textbook'],next:'end'}),
          L('没有。','Méiyǒu.','Không có.',{tags:['bosung'],next:'end'}),
          L('在这儿。','Zài zhèr.','Ở đây.',{tags:['textbook'],next:'end'})
        ],'Trả lời về dụng cụ.')
      }
    }
  ];
  w.HN_SCENARIOS=(w.HN_SCENARIOS||[]).concat(MORE);
})(window);
