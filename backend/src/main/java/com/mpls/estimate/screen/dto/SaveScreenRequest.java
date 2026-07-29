package com.mpls.estimate.screen.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SaveScreenRequest {

    private String screenCode;
    private String screenName;
    private String screenPath;
    private Integer sortOrder;
    private String useYn;
    private String description;
}
